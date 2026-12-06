import jetbrains.buildServer.configs.kotlin.*
import jetbrains.buildServer.configs.kotlin.buildFeatures.XmlReport
import jetbrains.buildServer.configs.kotlin.buildFeatures.commitStatusPublisher
import jetbrains.buildServer.configs.kotlin.buildFeatures.perfmon
import jetbrains.buildServer.configs.kotlin.buildFeatures.vcsLabeling
import jetbrains.buildServer.configs.kotlin.buildFeatures.xmlReport
import jetbrains.buildServer.configs.kotlin.buildSteps.ScriptBuildStep
import jetbrains.buildServer.configs.kotlin.buildSteps.script
import jetbrains.buildServer.configs.kotlin.projectFeatures.buildReportTab
import jetbrains.buildServer.configs.kotlin.triggers.vcs
import jetbrains.buildServer.configs.kotlin.vcs.GitVcsRoot

// Pipeline RotaCerta: 01 Commit -> 02 Aceitação -> 03 Lançamento.
// Segredos ficam como parâmetros seguros no projeto raiz do servidor TeamCity.

version = "2024.12"

project {
    description = "Gestão de pedidos e entregas - pipeline de CI/CD"

    vcsRoot(RepositorioGitHub)

    buildType(Commit)
    buildType(Aceitacao)
    buildType(Lancamento)
    buildTypesOrder = arrayListOf(Commit, Aceitacao, Lancamento)

    params {
        param("versao.base", "1.0")
        param("node.imagem", "node:22-alpine")
        param("env.DOCKERHUB_USER", "joaogabrielmaia")
        param("env.DOCKER_REPOSITORY", "joaogabrielmaia/rotacerta")
        param("env.PRODUCTION_URL", "https://rotacerta.onrender.com")
    }

    features {
        buildReportTab {
            id = "RELATORIO_COBERTURA"
            title = "Cobertura"
            startPage = "cobertura.zip!index.html"
        }
        buildReportTab {
            id = "RELATORIO_ACEITACAO"
            title = "Aceitação"
            startPage = "aceitacao.html"
        }
    }
}

object RepositorioGitHub : GitVcsRoot({
    name = "rotacerta (GitHub)"
    url = "https://github.com/Joaogabrielmaia/rotacerta.git"
    branch = "refs/heads/main"
    branchSpec = "+:refs/heads/*"
    useTagsAsBranches = false
    authMethod = password {
        userName = "%github.user%"
        password = "%github.token%"
    }
})

object Commit : BuildType({
    name = "01 · Etapa de Commit"
    description = "Build, análise estática e testes de unidade e integração"
    buildNumberPattern = "%versao.base%.%build.counter%"

    artifactRules = """
        rotacerta-dist.tgz
        reports/coverage => cobertura.zip
        reports/junit-*.xml => relatorios-testes
    """.trimIndent()

    vcs {
        root(RepositorioGitHub)
        cleanCheckout = true
    }

    params {
        param("env.CI", "true")
        param("env.APP_VERSION", "%build.number%")
    }

    steps {
        nodeStep("Instalar dependências", "npm ci --no-audit --no-fund")
        nodeStep("Análise estática (ESLint)", "npm run lint")
        nodeStep("Auditoria de dependências", "npm audit --omit=dev --audit-level=high")
        nodeStep("Compilação (build)", "npm run build")
        nodeStep("Testes de unidade", "VITEST_PROJECT=unit npx vitest run --project unit --coverage")
        nodeStep("Testes de integração", "VITEST_PROJECT=integration npx vitest run --project integration")
        nodeStep("Empacotar artefato", "tar -czf rotacerta-dist.tgz dist public package.json package-lock.json")
    }

    triggers {
        vcs {
            branchFilter = """
                +:*
                -:<default>
            """.trimIndent()
        }
    }

    features {
        xmlReport {
            reportType = XmlReport.XmlReportType.JUNIT
            rules = "reports/junit-*.xml"
        }
        commitStatusPublisher {
            vcsRootExtId = "${RepositorioGitHub.id}"
            publisher = github {
                githubUrl = "https://api.github.com"
                authType = personalToken {
                    token = "%github.token%"
                }
            }
        }
        perfmon {}
    }

    failureConditions {
        executionTimeoutMin = 15
    }

    requirements {
        exists("docker.server.version")
    }
})

object Aceitacao : BuildType({
    name = "02 · Teste de Aceitação"
    description = "Constrói a imagem candidata e roda os cenários BDD contra o container"
    buildNumberPattern = "${Commit.depParamRefs.buildNumber}"

    artifactRules = """
        rotacerta-image.tar.gz
        reports/aceitacao.html
        reports/junit-acceptance.xml => relatorios-testes
    """.trimIndent()

    vcs {
        root(RepositorioGitHub)
    }

    params {
        param("env.APP_VERSION", "%build.number%")
        param("env.GIT_COMMIT", "%build.vcs.number%")
        param("porta.aceitacao", "3100")
    }

    steps {
        script {
            name = "Construir imagem Docker"
            scriptContent = "ci/build-image.sh"
        }
        script {
            name = "Subir container de aceitação"
            scriptContent = "ci/start-container.sh rotacerta-aceitacao %porta.aceitacao%"
        }
        nodeStep(
            "Testes de aceitação (Cucumber)",
            """
                npm ci --no-audit --no-fund
                BASE_URL=http://localhost:%porta.aceitacao% EXPECTED_VERSION=%build.number% npm run test:acceptance
            """.trimIndent(),
            redeHost = true,
        )
        script {
            name = "Remover container"
            executionMode = BuildStep.ExecutionMode.ALWAYS
            scriptContent = "ci/stop-container.sh rotacerta-aceitacao"
        }
        script {
            name = "Exportar imagem aprovada"
            scriptContent = "ci/save-image.sh rotacerta-image.tar.gz"
        }
    }

    dependencies {
        snapshot(Commit) {
            onDependencyFailure = FailureAction.FAIL_TO_START
        }
    }

    features {
        xmlReport {
            reportType = XmlReport.XmlReportType.JUNIT
            rules = "reports/junit-acceptance.xml"
        }
    }

    failureConditions {
        executionTimeoutMin = 20
    }

    requirements {
        exists("docker.server.version")
        equals("teamcity.agent.jvm.os.family", "Linux")
    }
})

object Lancamento : BuildType({
    name = "03 · Lançamento"
    description = "Publica a imagem aprovada no Docker Hub e implanta no Render"
    type = BuildTypeSettings.Type.DEPLOYMENT
    maxRunningBuilds = 1
    enablePersonalBuilds = false
    buildNumberPattern = "${Commit.depParamRefs.buildNumber}"

    vcs {
        root(RepositorioGitHub)
    }

    params {
        param("env.APP_VERSION", "%build.number%")
    }

    steps {
        script {
            name = "Publicar imagem no Docker Hub"
            scriptContent = "ci/publish-image.sh rotacerta-image.tar.gz"
        }
        script {
            name = "Implantar no Render"
            scriptContent = "ci/deploy-render.sh"
        }
        script {
            name = "Smoke test em produção"
            scriptContent = "ci/smoke-test.sh"
        }
    }

    triggers {
        vcs {
            branchFilter = "+:<default>"
            watchChangesInDependencies = true
        }
    }

    dependencies {
        dependency(Aceitacao) {
            snapshot {
                onDependencyFailure = FailureAction.FAIL_TO_START
            }
            artifacts {
                artifactRules = "rotacerta-image.tar.gz"
            }
        }
    }

    features {
        vcsLabeling {
            vcsRootId = "${RepositorioGitHub.id}"
            labelingPattern = "v%system.build.number%"
            successfulOnly = true
            branchFilter = "+:<default>"
        }
    }

    failureConditions {
        executionTimeoutMin = 20
    }

    requirements {
        exists("docker.server.version")
    }
})

fun BuildSteps.nodeStep(nome: String, comando: String, redeHost: Boolean = false) {
    script {
        name = nome
        scriptContent = comando
        dockerImage = "%node.imagem%"
        dockerImagePlatform = ScriptBuildStep.ImagePlatform.Linux
        if (redeHost) dockerRunParameters = "--network host"
    }
}
