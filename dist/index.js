"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const envCandidates = [
    path_1.default.join(__dirname, "Handlers", ".env"),
    path_1.default.join(process.cwd(), "Handlers", ".env"),
    path_1.default.join(__dirname, ".env"),
    path_1.default.join(process.cwd(), ".env"),
];
const envFile = envCandidates.find((p) => fs_1.default.existsSync(p));
const { config } = require("dotenv");
config({ path: envFile });
require("./Handlers/Server");
