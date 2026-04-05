import { pgTable, serial, text, integer, real, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const settingsTable = pgTable("settings", {
  id: serial("id").primaryKey(),
  telegramLink: text("telegram_link").notNull().default("https://t.me/BAMBE11"),
  telegramGroupLink: text("telegram_group_link").notNull().default("https://t.me/BAMBE11"),
  telegramUsername: text("telegram_username").notNull().default("@BAMBE11"),
  contactPhone: text("contact_phone").notNull().default("+971501234567"),
  contactWhatsApp: text("contact_whatsapp").notNull().default("+971501234567"),
  adminUsdtWallet: text("admin_usdt_wallet").notNull().default("TRX7h..."),
  adminBnbWallet: text("admin_bnb_wallet").notNull().default("0x7h..."),
  adminBankDetails: text("admin_bank_details").notNull().default("Al Rajhi Bank - IBAN: SA..."),
  globalFeeAmount: real("global_fee_amount").notNull().default(150),
  globalFeeCurrency: text("global_fee_currency").notNull().default("USD"),
});

export const offersTable = pgTable("offers", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  time: text("time").notNull().default("الآن"),
  views: text("views").notNull().default("0"),
  pinned: boolean("pinned").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const packagesTable = pgTable("packages", {
  id: serial("id").primaryKey(),
  country: text("country").notNull(),
  flag: text("flag").notNull(),
  currency: text("currency").notNull(),
  subtitle: text("subtitle").notNull(),
  capital: text("capital").notNull(),
  dailyProfit: text("daily_profit").notNull(),
  totalReturn: text("total_return").notNull(),
  duration: text("duration").notNull().default("60 يوم"),
  popular: boolean("popular").notNull().default(false),
});

export const notificationsTable = pgTable("notifications", {
  id: serial("id").primaryKey(),
  type: text("type").notNull().default("general"),
  title: text("title").notNull(),
  content: text("content").notNull(),
  investorId: integer("investor_id"),
  read: boolean("read").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const investorsTable = pgTable("investors", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  capital: real("capital").notNull().default(0),
  currency: text("currency").notNull().default("AED"),
  dailyProfit: text("daily_profit").notNull().default("0"),
  profitFee: text("profit_fee").notNull().default("10"),
  totalProfit: text("total_profit").notNull().default("0"),
  status: text("status").notNull().default("active"),
  startDate: text("start_date").notNull(),
  country: text("country").notNull(),
  phone: text("phone").notNull().default(""),
  package: text("package").notNull().default(""),
  feePaid: boolean("fee_paid").notNull().default(false),
  withdrawalStatus: text("withdrawal_status").notNull().default("pending_fee"),
  investorBankName: text("investor_bank_name"),
  investorIBAN: text("investor_iban"),
  investorCryptoWallet: text("investor_crypto_wallet"),
});

export const withdrawalsTable = pgTable("withdrawals", {
  id: serial("id").primaryKey(),
  investorId: integer("investor_id").notNull(),
  amount: real("amount").notNull(),
  currency: text("currency").notNull(),
  method: text("method").notNull(),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertSettingsSchema = createInsertSchema(settingsTable).omit({ id: true });
export const insertOfferSchema = createInsertSchema(offersTable).omit({ id: true, createdAt: true });
export const insertPackageSchema = createInsertSchema(packagesTable).omit({ id: true });
export const insertNotificationSchema = createInsertSchema(notificationsTable).omit({ id: true, createdAt: true });
export const insertInvestorSchema = createInsertSchema(investorsTable).omit({ id: true });
export const insertWithdrawalSchema = createInsertSchema(withdrawalsTable).omit({ id: true, createdAt: true });

export type Settings = typeof settingsTable.$inferSelect;
export type Offer = typeof offersTable.$inferSelect;
export type Package = typeof packagesTable.$inferSelect;
export type Notification = typeof notificationsTable.$inferSelect;
export type Investor = typeof investorsTable.$inferSelect;
export type Withdrawal = typeof withdrawalsTable.$inferSelect;
