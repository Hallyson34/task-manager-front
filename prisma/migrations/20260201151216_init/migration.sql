-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isAdmin" BOOLEAN NOT NULL DEFAULT false,
    "phone" VARCHAR(20),
    "avatarUrl" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    "deletedAt" TIMESTAMPTZ(3),

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cars" (
    "id" UUID NOT NULL,
    "brand" VARCHAR(100) NOT NULL,
    "model" VARCHAR(100) NOT NULL,
    "version" VARCHAR(100),
    "category" VARCHAR(50) NOT NULL,
    "yearManufacture" INTEGER NOT NULL,
    "yearModel" INTEGER NOT NULL,
    "mileage" INTEGER NOT NULL,
    "fuelType" VARCHAR(50) NOT NULL,
    "transmission" VARCHAR(50) NOT NULL,
    "engineSize" VARCHAR(20),
    "color" VARCHAR(50) NOT NULL,
    "price" DECIMAL(10,2) NOT NULL,
    "acceptsTrade" BOOLEAN NOT NULL DEFAULT false,
    "doors" SMALLINT NOT NULL DEFAULT 4,
    "seats" SMALLINT NOT NULL DEFAULT 5,
    "features" JSONB NOT NULL DEFAULT '[]',
    "licensePlateEnd" VARCHAR(1),
    "observations" TEXT,
    "highlights" TEXT,
    "images" TEXT[],
    "slug" VARCHAR(255) NOT NULL,
    "metaTitle" VARCHAR(100),
    "metaDescription" VARCHAR(200),
    "active" BOOLEAN NOT NULL DEFAULT true,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "sold" BOOLEAN NOT NULL DEFAULT false,
    "viewCount" INTEGER NOT NULL DEFAULT 0,
    "createdById" UUID,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedById" UUID,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    "deletedById" UUID,
    "deletedAt" TIMESTAMPTZ(3),

    CONSTRAINT "cars_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "motorcycles" (
    "id" UUID NOT NULL,
    "brand" VARCHAR(100) NOT NULL,
    "model" VARCHAR(100) NOT NULL,
    "version" VARCHAR(100),
    "category" VARCHAR(50),
    "yearManufacture" INTEGER NOT NULL,
    "yearModel" INTEGER NOT NULL,
    "mileage" INTEGER NOT NULL,
    "fuelType" VARCHAR(50) NOT NULL,
    "transmission" VARCHAR(50) NOT NULL DEFAULT 'Manual',
    "engineSize" VARCHAR(20),
    "enginePower" VARCHAR(20),
    "cylinderCapacity" VARCHAR(20),
    "style" VARCHAR(50),
    "condition" VARCHAR(20) NOT NULL DEFAULT 'Seminova',
    "color" VARCHAR(50) NOT NULL,
    "price" DECIMAL(10,2) NOT NULL,
    "acceptsTrade" BOOLEAN NOT NULL DEFAULT false,
    "features" JSONB NOT NULL DEFAULT '[]',
    "licensePlateEnd" VARCHAR(1),
    "licensed" BOOLEAN NOT NULL DEFAULT true,
    "ownerCount" SMALLINT NOT NULL DEFAULT 1,
    "factoryReviewed" BOOLEAN NOT NULL DEFAULT false,
    "scheduledReviews" BOOLEAN NOT NULL DEFAULT false,
    "observations" TEXT,
    "highlights" TEXT,
    "images" TEXT[],
    "slug" VARCHAR(255) NOT NULL,
    "metaTitle" VARCHAR(100),
    "metaDescription" VARCHAR(200),
    "active" BOOLEAN NOT NULL DEFAULT true,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "sold" BOOLEAN NOT NULL DEFAULT false,
    "viewCount" INTEGER NOT NULL DEFAULT 0,
    "createdById" UUID,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedById" UUID,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    "deletedById" UUID,
    "deletedAt" TIMESTAMPTZ(3),

    CONSTRAINT "motorcycles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" UUID NOT NULL,
    "userId" UUID,
    "entityType" VARCHAR(50) NOT NULL,
    "entityId" UUID NOT NULL,
    "carId" UUID,
    "motorcycleId" UUID,
    "action" VARCHAR(50) NOT NULL,
    "changes" JSONB,
    "ipAddress" VARCHAR(45),
    "userAgent" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "error_logs" (
    "id" UUID NOT NULL,
    "userId" UUID,
    "errorType" VARCHAR(100) NOT NULL,
    "severity" VARCHAR(20) NOT NULL,
    "message" TEXT NOT NULL,
    "stackTrace" TEXT,
    "context" JSONB,
    "url" TEXT,
    "userAgent" TEXT,
    "browser" VARCHAR(100),
    "os" VARCHAR(100),
    "resolved" BOOLEAN NOT NULL DEFAULT false,
    "resolvedAt" TIMESTAMPTZ(3),
    "resolvedBy" UUID,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "error_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "page_views" (
    "id" UUID NOT NULL,
    "userId" UUID,
    "sessionId" UUID NOT NULL,
    "path" VARCHAR(500) NOT NULL,
    "title" VARCHAR(200),
    "referrer" TEXT,
    "userAgent" TEXT,
    "ipAddress" VARCHAR(45),
    "country" VARCHAR(50),
    "city" VARCHAR(100),
    "timeOnPage" INTEGER,
    "device" VARCHAR(50),
    "browser" VARCHAR(50),
    "os" VARCHAR(50),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "page_views_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vehicle_views" (
    "id" UUID NOT NULL,
    "userId" UUID,
    "sessionId" UUID NOT NULL,
    "vehicleType" VARCHAR(20) NOT NULL,
    "carId" UUID,
    "motorcycleId" UUID,
    "viewedImages" BOOLEAN NOT NULL DEFAULT false,
    "viewedWhatsApp" BOOLEAN NOT NULL DEFAULT false,
    "viewedPhone" BOOLEAN NOT NULL DEFAULT false,
    "sharedVehicle" BOOLEAN NOT NULL DEFAULT false,
    "timeOnPage" INTEGER,
    "referrer" TEXT,
    "utmSource" VARCHAR(100),
    "utmMedium" VARCHAR(100),
    "utmCampaign" VARCHAR(100),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "vehicle_views_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sales" (
    "id" UUID NOT NULL,
    "vehicleType" VARCHAR(20) NOT NULL,
    "carId" UUID,
    "motorcycleId" UUID,
    "listPrice" DECIMAL(10,2) NOT NULL,
    "salePrice" DECIMAL(10,2) NOT NULL,
    "discount" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "downPayment" DECIMAL(10,2),
    "financedAmount" DECIMAL(10,2),
    "paymentMethod" VARCHAR(50) NOT NULL,
    "paymentDetails" JSONB,
    "salesChannel" VARCHAR(50) NOT NULL,
    "salesChannelDetails" VARCHAR(200),
    "utmSource" VARCHAR(100),
    "utmMedium" VARCHAR(100),
    "utmCampaign" VARCHAR(100),
    "sellerId" UUID,
    "sellerCommission" DECIMAL(10,2),
    "customerName" VARCHAR(200) NOT NULL,
    "customerEmail" VARCHAR(255),
    "customerPhone" VARCHAR(20) NOT NULL,
    "customerCPF" VARCHAR(14),
    "customerCity" VARCHAR(100),
    "customerState" VARCHAR(2),
    "hadTradeIn" BOOLEAN NOT NULL DEFAULT false,
    "tradeInDetails" JSONB,
    "tradeInValue" DECIMAL(10,2),
    "daysToSell" INTEGER,
    "viewsBeforeSale" INTEGER NOT NULL DEFAULT 0,
    "leadsBeforeSale" INTEGER NOT NULL DEFAULT 0,
    "status" VARCHAR(50) NOT NULL DEFAULT 'Concluída',
    "notes" TEXT,
    "npsScore" SMALLINT,
    "customerFeedback" TEXT,
    "additionalCosts" DECIMAL(10,2),
    "costsDetails" JSONB,
    "netProfit" DECIMAL(10,2),
    "profitMargin" DECIMAL(5,2),
    "soldAt" TIMESTAMPTZ(3) NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "sales_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "system_config" (
    "id" UUID NOT NULL,
    "key" VARCHAR(100) NOT NULL,
    "value" TEXT NOT NULL,
    "type" VARCHAR(50) NOT NULL,
    "description" TEXT,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "system_config_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_email_idx" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_isAdmin_idx" ON "users"("isAdmin");

-- CreateIndex
CREATE INDEX "users_isActive_idx" ON "users"("isActive");

-- CreateIndex
CREATE UNIQUE INDEX "cars_slug_key" ON "cars"("slug");

-- CreateIndex
CREATE INDEX "cars_active_deletedAt_idx" ON "cars"("active", "deletedAt");

-- CreateIndex
CREATE INDEX "cars_featured_active_idx" ON "cars"("featured", "active");

-- CreateIndex
CREATE INDEX "cars_brand_model_idx" ON "cars"("brand", "model");

-- CreateIndex
CREATE INDEX "cars_category_idx" ON "cars"("category");

-- CreateIndex
CREATE INDEX "cars_price_idx" ON "cars"("price");

-- CreateIndex
CREATE INDEX "cars_yearModel_idx" ON "cars"("yearModel");

-- CreateIndex
CREATE INDEX "cars_slug_idx" ON "cars"("slug");

-- CreateIndex
CREATE INDEX "cars_sold_idx" ON "cars"("sold");

-- CreateIndex
CREATE INDEX "cars_features_idx" ON "cars" USING GIN ("features");

-- CreateIndex
CREATE INDEX "cars_createdAt_idx" ON "cars"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "motorcycles_slug_key" ON "motorcycles"("slug");

-- CreateIndex
CREATE INDEX "motorcycles_active_deletedAt_idx" ON "motorcycles"("active", "deletedAt");

-- CreateIndex
CREATE INDEX "motorcycles_featured_active_idx" ON "motorcycles"("featured", "active");

-- CreateIndex
CREATE INDEX "motorcycles_brand_model_idx" ON "motorcycles"("brand", "model");

-- CreateIndex
CREATE INDEX "motorcycles_category_idx" ON "motorcycles"("category");

-- CreateIndex
CREATE INDEX "motorcycles_price_idx" ON "motorcycles"("price");

-- CreateIndex
CREATE INDEX "motorcycles_yearModel_idx" ON "motorcycles"("yearModel");

-- CreateIndex
CREATE INDEX "motorcycles_style_idx" ON "motorcycles"("style");

-- CreateIndex
CREATE INDEX "motorcycles_slug_idx" ON "motorcycles"("slug");

-- CreateIndex
CREATE INDEX "motorcycles_sold_idx" ON "motorcycles"("sold");

-- CreateIndex
CREATE INDEX "motorcycles_features_idx" ON "motorcycles" USING GIN ("features");

-- CreateIndex
CREATE INDEX "motorcycles_createdAt_idx" ON "motorcycles"("createdAt");

-- CreateIndex
CREATE INDEX "audit_logs_userId_idx" ON "audit_logs"("userId");

-- CreateIndex
CREATE INDEX "audit_logs_entityType_entityId_idx" ON "audit_logs"("entityType", "entityId");

-- CreateIndex
CREATE INDEX "audit_logs_action_idx" ON "audit_logs"("action");

-- CreateIndex
CREATE INDEX "audit_logs_createdAt_idx" ON "audit_logs"("createdAt");

-- CreateIndex
CREATE INDEX "audit_logs_carId_idx" ON "audit_logs"("carId");

-- CreateIndex
CREATE INDEX "audit_logs_motorcycleId_idx" ON "audit_logs"("motorcycleId");

-- CreateIndex
CREATE INDEX "error_logs_userId_idx" ON "error_logs"("userId");

-- CreateIndex
CREATE INDEX "error_logs_errorType_idx" ON "error_logs"("errorType");

-- CreateIndex
CREATE INDEX "error_logs_severity_idx" ON "error_logs"("severity");

-- CreateIndex
CREATE INDEX "error_logs_resolved_idx" ON "error_logs"("resolved");

-- CreateIndex
CREATE INDEX "error_logs_createdAt_idx" ON "error_logs"("createdAt");

-- CreateIndex
CREATE INDEX "page_views_userId_idx" ON "page_views"("userId");

-- CreateIndex
CREATE INDEX "page_views_sessionId_idx" ON "page_views"("sessionId");

-- CreateIndex
CREATE INDEX "page_views_path_idx" ON "page_views"("path");

-- CreateIndex
CREATE INDEX "page_views_createdAt_idx" ON "page_views"("createdAt");

-- CreateIndex
CREATE INDEX "page_views_device_idx" ON "page_views"("device");

-- CreateIndex
CREATE INDEX "vehicle_views_userId_idx" ON "vehicle_views"("userId");

-- CreateIndex
CREATE INDEX "vehicle_views_sessionId_idx" ON "vehicle_views"("sessionId");

-- CreateIndex
CREATE INDEX "vehicle_views_carId_idx" ON "vehicle_views"("carId");

-- CreateIndex
CREATE INDEX "vehicle_views_motorcycleId_idx" ON "vehicle_views"("motorcycleId");

-- CreateIndex
CREATE INDEX "vehicle_views_vehicleType_idx" ON "vehicle_views"("vehicleType");

-- CreateIndex
CREATE INDEX "vehicle_views_createdAt_idx" ON "vehicle_views"("createdAt");

-- CreateIndex
CREATE INDEX "vehicle_views_viewedWhatsApp_idx" ON "vehicle_views"("viewedWhatsApp");

-- CreateIndex
CREATE UNIQUE INDEX "sales_carId_key" ON "sales"("carId");

-- CreateIndex
CREATE UNIQUE INDEX "sales_motorcycleId_key" ON "sales"("motorcycleId");

-- CreateIndex
CREATE INDEX "sales_vehicleType_idx" ON "sales"("vehicleType");

-- CreateIndex
CREATE INDEX "sales_carId_idx" ON "sales"("carId");

-- CreateIndex
CREATE INDEX "sales_motorcycleId_idx" ON "sales"("motorcycleId");

-- CreateIndex
CREATE INDEX "sales_sellerId_idx" ON "sales"("sellerId");

-- CreateIndex
CREATE INDEX "sales_salesChannel_idx" ON "sales"("salesChannel");

-- CreateIndex
CREATE INDEX "sales_paymentMethod_idx" ON "sales"("paymentMethod");

-- CreateIndex
CREATE INDEX "sales_soldAt_idx" ON "sales"("soldAt");

-- CreateIndex
CREATE INDEX "sales_status_idx" ON "sales"("status");

-- CreateIndex
CREATE INDEX "sales_customerCity_customerState_idx" ON "sales"("customerCity", "customerState");

-- CreateIndex
CREATE INDEX "sales_hadTradeIn_idx" ON "sales"("hadTradeIn");

-- CreateIndex
CREATE INDEX "sales_utmSource_utmMedium_utmCampaign_idx" ON "sales"("utmSource", "utmMedium", "utmCampaign");

-- CreateIndex
CREATE UNIQUE INDEX "system_config_key_key" ON "system_config"("key");

-- AddForeignKey
ALTER TABLE "cars" ADD CONSTRAINT "cars_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cars" ADD CONSTRAINT "cars_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cars" ADD CONSTRAINT "cars_deletedById_fkey" FOREIGN KEY ("deletedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "motorcycles" ADD CONSTRAINT "motorcycles_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "motorcycles" ADD CONSTRAINT "motorcycles_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "motorcycles" ADD CONSTRAINT "motorcycles_deletedById_fkey" FOREIGN KEY ("deletedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_carId_fkey" FOREIGN KEY ("carId") REFERENCES "cars"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_motorcycleId_fkey" FOREIGN KEY ("motorcycleId") REFERENCES "motorcycles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "page_views" ADD CONSTRAINT "page_views_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vehicle_views" ADD CONSTRAINT "vehicle_views_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vehicle_views" ADD CONSTRAINT "vehicle_views_carId_fkey" FOREIGN KEY ("carId") REFERENCES "cars"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vehicle_views" ADD CONSTRAINT "vehicle_views_motorcycleId_fkey" FOREIGN KEY ("motorcycleId") REFERENCES "motorcycles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sales" ADD CONSTRAINT "sales_carId_fkey" FOREIGN KEY ("carId") REFERENCES "cars"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sales" ADD CONSTRAINT "sales_motorcycleId_fkey" FOREIGN KEY ("motorcycleId") REFERENCES "motorcycles"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sales" ADD CONSTRAINT "sales_sellerId_fkey" FOREIGN KEY ("sellerId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
