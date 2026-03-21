-- CreateTable
CREATE TABLE "ticket_support_roles" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "roleId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ticket_support_roles_id_fkey" FOREIGN KEY ("id") REFERENCES "ticket_config" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ticket_config" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "guildId" TEXT NOT NULL,
    "transcriptChannelId" TEXT,
    "categoryId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "ticket_support_roles_roleId_key" ON "ticket_support_roles"("roleId");

-- CreateIndex
CREATE UNIQUE INDEX "ticket_config_guildId_key" ON "ticket_config"("guildId");

-- CreateIndex
CREATE UNIQUE INDEX "ticket_config_categoryId_key" ON "ticket_config"("categoryId");
