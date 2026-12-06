export class AppError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code: string,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export class NotFoundError extends AppError {
  constructor(recurso: string, id: string) {
    super(`${recurso} ${id} não encontrado`, 404, "NAO_ENCONTRADO");
  }
}

export class ValidationError extends AppError {
  constructor(
    message: string,
    public readonly detalhes: string[] = [],
  ) {
    super(message, 400, "DADOS_INVALIDOS");
  }
}

export class BusinessRuleError extends AppError {
  constructor(message: string) {
    super(message, 422, "REGRA_DE_NEGOCIO");
  }
}
