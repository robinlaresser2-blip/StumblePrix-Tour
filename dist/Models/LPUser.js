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
exports.LPUser = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const UserCollection = new mongoose_1.Schema({
    Nickname: { type: String, required: true, unique: true },
    UserId: { type: String, required: true, unique: true },
    DeviceIdentifier: { type: String, required: true, unique: true },
    DeviceName: { type: String, required: true, unique: false },
    DevicePlatform: { type: Number, required: true, unique: false },
    ClientToken: { type: String, required: true, unique: false },
    AccessToken: { type: String, required: true, unique: true },
    RefreshToken: { type: String, required: false, unique: false },
    ExpireAt: { type: Date, required: false, unique: false },
});
UserCollection.index({ ClientToken: 1 });
UserCollection.index({ RefreshToken: 1 });
UserCollection.index({ ExpireAt: 1 });
UserCollection.index({ DeviceName: 1 });
UserCollection.index({ DevicePlatform: 1 });
exports.LPUser = mongoose_1.default.model("LPUser", UserCollection, "LP Users");
