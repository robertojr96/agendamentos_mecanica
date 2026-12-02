CREATE TYPE "status_agendamento" AS ENUM (
    'AGENDADO',
    'CONFIRMADO',
    'EM_ANDAMENTO',
    'CONCLUIDO',
    'CANCELADO'
);

CREATE TABLE "veiculos" (
    "id" SERIAL NOT NULL,
    "clienteId" INTEGER NOT NULL,
    "placa" TEXT NOT NULL,
    "marca" TEXT NOT NULL,
    "modelo" TEXT NOT NULL,
    "ano" INTEGER NOT NULL,
    "cor" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "veiculos_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "veiculos_clienteId_fkey" FOREIGN KEY ("clienteId")
        REFERENCES "Clientes"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "veiculos_placa_key" ON "veiculos"("placa");
CREATE INDEX "veiculos_clienteId_idx" ON "veiculos"("clienteId");

CREATE TABLE "agendamentos" (
    "id" SERIAL NOT NULL,
    "clienteId" INTEGER NOT NULL,
    "veiculoId" INTEGER NOT NULL,
    "dataHora" TIMESTAMP(3) NOT NULL,
    "servico" TEXT NOT NULL,
    "status" "status_agendamento" NOT NULL DEFAULT 'AGENDADO',
    "observacoes" TEXT,
    "valor" DECIMAL(10,2),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "agendamentos_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "agendamentos_clienteId_fkey" FOREIGN KEY ("clienteId")
        REFERENCES "Clientes"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "agendamentos_veiculoId_fkey" FOREIGN KEY ("veiculoId")
        REFERENCES "veiculos"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE INDEX "agendamentos_dataHora_idx" ON "agendamentos"("dataHora");
CREATE INDEX "agendamentos_status_dataHora_idx" ON "agendamentos"("status", "dataHora");

CREATE TABLE "atendimentos" (
    "id" SERIAL NOT NULL,
    "agendamentoId" INTEGER NOT NULL,
    "concluidoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "observacoes" TEXT,
    "valor" DECIMAL(10,2),
    CONSTRAINT "atendimentos_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "atendimentos_agendamentoId_fkey" FOREIGN KEY ("agendamentoId")
        REFERENCES "agendamentos"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "atendimentos_agendamentoId_key" ON "atendimentos"("agendamentoId");
CREATE INDEX "atendimentos_concluidoEm_idx" ON "atendimentos"("concluidoEm");
