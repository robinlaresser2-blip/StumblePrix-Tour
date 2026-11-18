"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.ScheduledTournament = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const ScheduledTournamentSchema = new mongoose_1.Schema({
    ScheduleId: { type: String, required: true, unique: true },
    TournamentTemplate: { type: mongoose_1.Schema.Types.Mixed, required: true },
    ScheduleType: {
        type: String,
        required: true,
        enum: ["once", "recurring_weekly", "recurring_daily", "recurring_hourly"],
    },
    NextExecutionTime: { type: Date, required: true },
    IsActive: { type: Boolean, required: true, default: true },
    CreatedAt: { type: Date, required: true, default: Date.now },
    DayOfWeek: { type: Number, min: 0, max: 6 },
    TimeOfDay: {
        hours: { type: Number, required: true, min: 0, max: 23 },
        minutes: { type: Number, required: true, min: 0, max: 59 },
    },
    SignupStartMinutes: { type: Number, default: 0 },
    TournamentStartMinutes: { type: Number, default: 45 },
});
ScheduledTournamentSchema.index({ NextExecutionTime: 1 });
ScheduledTournamentSchema.index({ IsActive: 1 });
ScheduledTournamentSchema.index({ ScheduleType: 1 });
ScheduledTournamentSchema.index({ NextExecutionTime: 1, IsActive: 1 });
ScheduledTournamentSchema.index({ CreatedAt: 1 });
ScheduledTournamentSchema.index({ DayOfWeek: 1 });
ScheduledTournamentSchema.index({ "TimeOfDay.hours": 1, "TimeOfDay.minutes": 1 });
ScheduledTournamentSchema.index({ SignupStartMinutes: 1 });
ScheduledTournamentSchema.index({ TournamentStartMinutes: 1 });
ScheduledTournamentSchema.index({ IsActive: 1, NextExecutionTime: 1, ScheduleType: 1 });
ScheduledTournamentSchema.index({ ScheduleType: 1, NextExecutionTime: 1 });
exports.ScheduledTournament = mongoose_1.default.model("ScheduledTournament", ScheduledTournamentSchema, "Scheduled Tournaments");
