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

// Pipeline RotaCerta: 01 Commit -> 02 Aceitação -> 03 Lançamento (+ 04 Rollback manual).
// Segredos ficam como parâmetros seguros no projeto raiz do servidor TeamCity.

version = "2025.07"

project {
    description = "Gestão de pedidos e entregas - pipeline de CI/CD"

    vcsRoot(RepositorioGitHub)

    buildType(Commit)
    buildType(Aceitacao)
    buildType(Lancamento)
    buildType(Rollback)
    buildTypesOrder = arrayListOf(Commit, Aceitacao, Lancamento, Rollback)

    params {
        param("versao.base", "1.0")
        param("node.imagem", "node:22-alpine")
        param("playwright.imagem", "mcr.microsoft.com/playwright:v1.65.2-noble")
        param("env.DOCKERHUB_USER", "joaogabrielmaia")
        param("env.DOCKER_REPOSITORY", "joaogabrielmaia/rotacerta")
        param("env.PRODUCTION_URL", "https://rotacerta-6zii.onrender.com")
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

    cleanup {
        baseRule {
            artifacts(builds = 30)
            preventDependencyCleanup = true
        }
    }
}

object RepositorioGitHub : GitVcsRoot({
    name = "rotacerta (GitHub)"
    url = "https://github.com/Joaogabrielmaia/Rotacerta.git"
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
        rotacerta-dist.tgz.sha256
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
        script {
            name = "Número do build"
            scriptContent = "ci/build-number.sh %teamcity.build.branch.is_default% %build.number% %teamcity.build.branch%"
        }
        Etapas.node(this, "Instalar dependências", "npm ci --no-audit --no-fund")
        Etapas.node(this, "Análise estática (ESLint)", "npm run lint")
        Etapas.node(this, "Auditoria de dependências", "npm audit --omit=dev --audit-level=high")
        Etapas.node(this, "Compilação (build)", "npm run build")
        Etapas.node(this, "Testes de unidade", "VITEST_PROJECT=unit npx vitest run --project unit --coverage")
        Etapas.node(this, "Testes de integração", "VITEST_PROJECT=integration npx vitest run --project integration")
        Etapas.node(
            this,
            "Empacotar artefato",
            """
                npm pkg set version="${'$'}(cat build-number.txt)"
                tar -czf rotacerta-dist.tgz dist public package.json package-lock.json
                sha256sum rotacerta-dist.tgz | tee rotacerta-dist.tgz.sha256
            """.trimIndent(),
        )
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
                authType = vcsRoot()
            }
        }
        perfmon {}
    }

    failureConditions {
        executionTimeoutMin = 15
    }

    requirements {
        exists("docker.server.version")
        contains("teamcity.agent.jvm.os.name", "Linux")
    }
})

object Aceitacao : BuildType({
    name = "02 · Teste de Aceitação"
    description = "Empacota o dist/ aprovado no commit em uma imagem e roda os cenários BDD contra o container"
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
            name = "Construir imagem Docker com o dist/ da etapa de commit"
            scriptContent = "ci/build-image.sh rotacerta-dist.tgz"
        }
        script {
            name = "Subir container de aceitação"
            scriptContent = "ci/start-container.sh rotacerta-aceitacao %porta.aceitacao%"
        }
        Etapas.node(
            this,
            "Testes de aceitação (Cucumber + navegador)",
            """
                npm ci --no-audit --no-fund
                BASE_URL=http://localhost:%porta.aceitacao% EXPECTED_VERSION=%build.number% npm run test:acceptance
            """.trimIndent(),
            imagem = "%playwright.imagem%",
            parametrosDocker = "--network host --ipc=host",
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
        dependency(Commit) {
            snapshot {
                onDependencyFailure = FailureAction.FAIL_TO_START
            }
            artifacts {
                artifactRules = """
                    rotacerta-dist.tgz
                    rotacerta-dist.tgz.sha256
                """.trimIndent()
            }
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
        contains("teamcity.agent.jvm.os.name", "Linux")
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
        contains("teamcity.agent.jvm.os.name", "Linux")
    }
})

object Rollback : BuildType({
    name = "04 · Rollback"
    description = "Reimplanta no Render uma versão já publicada no Docker Hub"
    type = BuildTypeSettings.Type.DEPLOYMENT
    maxRunningBuilds = 1
    enablePersonalBuilds = false
    buildNumberPattern = "rollback-%env.APP_VERSION%-%build.counter%"

    vcs {
        root(RepositorioGitHub)
    }

    params {
        text(
            "env.APP_VERSION",
            "",
            label = "Versão a restaurar",
            description = "Tag já publicada no Docker Hub, por exemplo 1.0.12",
            display = ParameterDisplay.PROMPT,
            regex = """^\d+\.\d+\.\d+${'$'}""",
            validationMessage = "Use o formato 1.0.N",
        )
    }

    steps {
        script {
            name = "Implantar versão anterior no Render"
            scriptContent = "ci/deploy-render.sh"
        }
        script {
            name = "Smoke test em produção"
            scriptContent = "ci/smoke-test.sh"
        }
    }

    requirements {
        contains("teamcity.agent.jvm.os.name", "Linux")
    }
})

object Etapas {
    fun node(
        passos: BuildSteps,
        nome: String,
        comando: String,
        imagem: String = "%node.imagem%",
        parametrosDocker: String? = null,
    ) {
        passos.script {
            name = nome
            scriptContent = comando
            dockerImage = imagem
            dockerImagePlatform = ScriptBuildStep.ImagePlatform.Linux
            if (parametrosDocker != null) dockerRunParameters = parametrosDocker
        }
    }
}
