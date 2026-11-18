"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const joi_1 = __importDefault(require("joi"));
const Constants_1 = require("../../Modules/Constants");
const App = (0, express_1.Router)();
const NotificationSchema = joi_1.default
    .object({
    backbone_app_id: joi_1.default.string().required().valid(Constants_1.AppId),
    "x-unity-version": joi_1.default.string().required(),
    access_token: joi_1.default.string().required(),
})
    .unknown(true);
App.post("/notificationGetActive", async (req, res) => {
    return res.json().status(200);
});
exports.default = {
    App,
    DefaultAPI: "/api/v1",
};
