"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TournamentBot = void 0;
const discord_js_1 = require("discord.js");
const Database_1 = require("./Database");
const Config_1 = require("../Backbone/Config");
const Extensions_1 = require("../Modules/Extensions");
const Tournament_1 = require("../Models/Tournament");
const Logger_1 = require("../Modules/Logger");
const Scheduler_1 = require("./Scheduler");
const Properties_1 = require("../Backbone/Settings/Properties");
const GetMatches_1 = require("../Backbone/Logic/GetMatches");
const BackboneUser_1 = require("../Models/BackboneUser");
const Matches_1 = require("../Models/Matches");
const Config_2 = require("../Backbone/Config");
const AllowedRoleId = process.env.DISCORD_ALLOWED_ROLE_ID || "";
class TournamentBot {
    static async Start() {
        this.client = new discord_js_1.Client({ intents: [discord_js_1.GatewayIntentBits.Guilds] });
        this.rest = new discord_js_1.REST({ version: "10" }).setToken(process.env.BOT_TOKEN || "");
        this.regionChoices = Object.keys(Config_1.Regions).map((name) => ({
            name,
            value: Config_1.Regions[name],
        }));
        this.emoteCombinations = this.generateEmoteCombinations();
        this.commands = this.buildCommands();
        this.setupEventListeners();
        try {
            await this.client.login(process.env.BOT_TOKEN);
            (0, Logger_1.msg)(`logged in as ${this.client.user?.tag}`);
        }
        catch (error) {
            console.error("setup failed:", error);
            throw error;
        }
    }
    static generateEmoteCombinations() {
        const combinations = [];
        const groupKeys = Object.keys(Config_1.EmoteGroupDefinitions);
        for (let i = 1; i < 1 << groupKeys.length; i++) {
            let mask = 0;
            let names = [];
            for (let j = 0; j < groupKeys.length; j++) {
                if ((i >> j) & 1) {
                    const key = groupKeys[j];
                    mask |= Config_1.EmoteGroupDefinitions[key].mask;
                    names.push(key);
                }
            }
            combinations.push({
                name: names.join(" & "),
                value: (-1000 - mask).toString(),
            });
        }
        combinations.sort((a, b) => {
            const countA = a.name.split("&").length;
            const countB = b.name.split("&").length;
            if (countA !== countB)
                return countA - countB;
            return a.name.localeCompare(b.name);
        });
        combinations.unshift({ name: "Disable All Emotes", value: "0" }, { name: "Special Emotes", value: "-1" });
        return combinations;
    }
    static normalizeImageUrl(rawUrl, size = 512) {
        if (!rawUrl)
            return rawUrl;
        try {
            const url = new URL(rawUrl);
            const host = url.hostname.toLowerCase();
            const isDiscordCdn = host === "cdn.discordapp.com" || host.endsWith(".discordapp.com");
            if (!isDiscordCdn)
                return rawUrl;
            const currentSize = url.searchParams.get("size");
            if (!currentSize || Number(currentSize) !== size) {
                url.searchParams.set("size", String(size));
            }
            return url.toString();
        }
        catch {
            return rawUrl;
        }
    }
    static buildCommands() {
        return [
            new discord_js_1.SlashCommandBuilder()
                .setName("create")
                .setDescription("criar torneio")
                .addStringOption((opt) => opt
                .setName("name")
                .setDescription("nome do torneio")
                .setRequired(true))
                .addIntegerOption((opt) => opt
                .setName("players")
                .setDescription("max jogadores")
                .setRequired(true)
                .setMinValue(8)
                .setMaxValue(1024))
                .addIntegerOption((opt) => opt
                .setName("start")
                .setDescription("comeca em minutos")
                .setRequired(true))
                .addStringOption((opt) => opt
                .setName("region")
                .setDescription("regiao")
                .setRequired(true)
                .addChoices(...this.regionChoices))
                .addStringOption((opt) => opt
                .setName("type")
                .setDescription("tipo de fase")
                .setRequired(true)
                .addChoices({ name: "roundrobin", value: "roundrobin" }, { name: "bracket", value: "bracket" }))
                .addIntegerOption((opt) => opt.setName("party").setDescription("tamanho do party").setRequired(false))
                .addIntegerOption((opt) => opt.setName("fee").setDescription("taxa de entrada").setRequired(false))
                .addStringOption((opt) => opt
                .setName("maps")
                .setDescription("mapas separados por virgula")
                .setRequired(false)
                .setAutocomplete(true))
                .addStringOption((opt) => opt
                .setName("emotepreset")
                .setDescription("preset de emotes desativados")
                .setRequired(false)
                .setAutocomplete(true))
                .addStringOption((opt) => opt
                .setName("disabledemotes")
                .setDescription("emotes desativados (nomes ou IDs separados por virgula)")
                .setRequired(false))
                .addStringOption((opt) => opt.setName("image").setDescription("url da imagem").setRequired(false))
                .addStringOption((opt) => opt.setName("color").setDescription("cor em hex").setRequired(false))
                .addBooleanOption((opt) => opt.setName("invite").setDescription("somente convite").setRequired(false))
                .addIntegerOption((opt) => opt.setName("prizepool").setDescription("valor total do prize pool (opcional, distribui automaticamente)").setRequired(false))
                .addStringOption((opt) => opt.setName("streamurl").setDescription("url da stream (opcional)").setRequired(false))
                .toJSON(),
            new discord_js_1.SlashCommandBuilder()
                .setName("schedule")
                .setDescription("agendar criacao e inicio do torneio")
                .addStringOption((opt) => opt
                .setName("name")
                .setDescription("nome do torneio")
                .setRequired(true))
                .addIntegerOption((opt) => opt
                .setName("players")
                .setDescription("max jogadores")
                .setRequired(true)
                .setMinValue(8)
                .setMaxValue(1024))
                .addStringOption((opt) => opt
                .setName("createat")
                .setDescription("hora de criacao (HH:mm)")
                .setRequired(true))
                .addStringOption((opt) => opt
                .setName("startat")
                .setDescription("hora de inicio (HH:mm)")
                .setRequired(true))
                .addIntegerOption((opt) => opt
                .setName("signupmins")
                .setDescription("minutos que as inscricoes ficam abertas")
                .setRequired(true))
                .addStringOption((opt) => opt
                .setName("region")
                .setDescription("regiao")
                .setRequired(true)
                .addChoices(...this.regionChoices))
                .addStringOption((opt) => opt
                .setName("type")
                .setDescription("tipo de fase")
                .setRequired(true)
                .addChoices({ name: "roundrobin", value: "roundrobin" }, { name: "bracket", value: "bracket" }))
                .addStringOption((opt) => opt
                .setName("date")
                .setDescription("data (YYYY-MM-DD)")
                .setRequired(false))
                .addStringOption((opt) => opt
                .setName("data")
                .setDescription("data (DD/MM/YY)")
                .setRequired(false))
                .addIntegerOption((opt) => opt.setName("party").setDescription("tamanho do party").setRequired(false))
                .addIntegerOption((opt) => opt.setName("fee").setDescription("taxa de entrada").setRequired(false))
                .addStringOption((opt) => opt
                .setName("maps")
                .setDescription("mapas separados por virgula")
                .setRequired(false)
                .setAutocomplete(true))
                .addStringOption((opt) => opt
                .setName("emotepreset")
                .setDescription("preset de emotes desativados")
                .setRequired(false)
                .setAutocomplete(true))
                .addStringOption((opt) => opt
                .setName("disabledemotes")
                .setDescription("emotes desativados (nomes ou IDs separados por virgula)")
                .setRequired(false))
                .addStringOption((opt) => opt.setName("image").setDescription("url da imagem").setRequired(false))
                .addStringOption((opt) => opt.setName("color").setDescription("cor em hex").setRequired(false))
                .addBooleanOption((opt) => opt.setName("invite").setDescription("somente convite").setRequired(false))
                .toJSON(),
            new discord_js_1.SlashCommandBuilder()
                .setName("start")
                .setDescription("forcar inicio do torneio")
                .addStringOption((opt) => opt.setName("id").setDescription("id").setRequired(true))
                .toJSON(),
            new discord_js_1.SlashCommandBuilder()
                .setName("emoteslist")
                .setDescription("listar emotes especiais e ids")
                .toJSON(),
            new discord_js_1.SlashCommandBuilder()
                .setName("presets")
                .setDescription("criar torneio por preset")
                .addStringOption((opt) => opt
                .setName("preset")
                .setDescription("nome do preset")
                .setRequired(true)
                .addChoices({ name: "1v1 Block Dash Only Punch", value: "1v1_blockdash_punch" }, { name: "2v2 Block Dash Only Punch", value: "2v2_blockdash_punch" }))
                .addStringOption((opt) => opt.setName("name").setDescription("nome do torneio").setRequired(true))
                .addIntegerOption((opt) => opt
                .setName("players")
                .setDescription("max jogadores")
                .setRequired(true)
                .setMinValue(8)
                .setMaxValue(1024))
                .addStringOption((opt) => opt
                .setName("region")
                .setDescription("regiao")
                .setRequired(true)
                .addChoices(...this.regionChoices))
                .addIntegerOption((opt) => opt
                .setName("start")
                .setDescription("comeca em minutos")
                .setRequired(true))
                .addStringOption((opt) => opt.setName("image").setDescription("url da imagem").setRequired(false))
                .toJSON(),
            new discord_js_1.SlashCommandBuilder()
                .setName("list")
                .setDescription("mostrar torneios")
                .addStringOption((opt) => opt
                .setName("region")
                .setDescription("filtro de regiao")
                .setRequired(false)
                .addChoices(...this.regionChoices))
                .addIntegerOption((opt) => opt
                .setName("status")
                .setDescription("filtro de status")
                .setRequired(false)
                .addChoices({ name: "nao iniciado", value: 0 }, { name: "aberto", value: 1 }, { name: "fechado", value: 2 }, { name: "finalizado", value: 3 }, { name: "cancelado", value: 4 }, { name: "em andamento", value: 5 }))
                .toJSON(),
            new discord_js_1.SlashCommandBuilder()
                .setName("delete")
                .setDescription("excluir torneio")
                .addStringOption((opt) => opt.setName("id").setDescription("id").setRequired(true))
                .toJSON(),
            new discord_js_1.SlashCommandBuilder()
                .setName("edit")
                .setDescription("editar torneio")
                .addStringOption((opt) => opt.setName("id").setDescription("id").setRequired(true))
                .addStringOption((opt) => opt.setName("name").setDescription("nome").setRequired(false))
                .addIntegerOption((opt) => opt.setName("max").setDescription("max jogadores").setRequired(false))
                .addIntegerOption((opt) => opt.setName("fee").setDescription("taxa de entrada").setRequired(false))
                .addIntegerOption((opt) => opt.setName("time").setDescription("novo tempo de inicio em minutos a partir de agora").setRequired(false))
                .addIntegerOption((opt) => opt.setName("rounds").setDescription("numero de rounds").setRequired(false).setMinValue(1).setMaxValue(20))
                .addStringOption((opt) => opt
                .setName("emotepreset")
                .setDescription("preset de emotes desativados")
                .setRequired(false)
                .setAutocomplete(true))
                .addStringOption((opt) => opt
                .setName("disabledemotes")
                .setDescription("emotes desativados (nomes separados por virgula) ex: (Punch, Kick)")
                .setRequired(false))
                .toJSON(),
            new discord_js_1.SlashCommandBuilder()
                .setName("wo")
                .setDescription("avanca o jogador no round atual (walkover)")
                .addStringOption((opt) => opt.setName("tourid").setDescription("id do torneio").setRequired(true))
                .addStringOption((opt) => opt.setName("playerid").setDescription("id do jogador").setRequired(true))
                .toJSON(),
            new discord_js_1.SlashCommandBuilder()
                .setName("invitetour")
                .setDescription("convidar jogadores para torneio privado")
                .addStringOption((opt) => opt.setName("tourid").setDescription("id do torneio").setRequired(true))
                .addStringOption((opt) => opt
                .setName("userid")
                .setDescription("ids separados por virgula")
                .setRequired(true))
                .toJSON(),
            new discord_js_1.SlashCommandBuilder()
                .setName("resetranking")
                .setDescription("resetar TournamentsWon de todos os jogadores")
                .toJSON(),
            new discord_js_1.SlashCommandBuilder()
                .setName("addtorneio")
                .setDescription("adicionar torneios ganhos a um jogador")
                .addStringOption((opt) => opt.setName("userid").setDescription("id do jogador").setRequired(true))
                .addIntegerOption((opt) => opt.setName("quantidade").setDescription("quantidade a adicionar").setRequired(true).setMinValue(1))
                .toJSON(),
            new discord_js_1.SlashCommandBuilder()
                .setName("removertorneio")
                .setDescription("remover torneios ganhos de um jogador")
                .addStringOption((opt) => opt.setName("userid").setDescription("id do jogador").setRequired(true))
                .addIntegerOption((opt) => opt.setName("quantidade").setDescription("quantidade a remover").setRequired(true).setMinValue(1))
                .toJSON(),
        ];
    }
    static setupEventListeners() {
        this.client.once("clientReady", async () => {
            await this.setupCommands();
            (0, Logger_1.msg)(`logged in as ${this.client.user?.tag}`);
        });
        this.client.on("interactionCreate", async (interaction) => {
            if (interaction.isAutocomplete()) {
                await this.handleAutocomplete(interaction);
            }
            else if (interaction.isChatInputCommand()) {
                await this.handleCommand(interaction);
            }
        });
    }
    static async setupCommands() {
        const appId = process.env.DISCORD_APP_ID;
        const guildId = process.env.DISCORD_GUILD_ID;
        if (!appId || !guildId) {
            (0, Logger_1.msg)("DISCORD_APP_ID or DISCORD_GUILD_ID not set; skipping slash command registration.");
            return;
        }
        try {
            await this.rest.put(discord_js_1.Routes.applicationGuildCommands(appId, guildId), { body: this.commands });
            (0, Logger_1.msg)("commands ready");
        }
        catch (error) {
            console.error("setup failed:", error);
        }
    }
    static async handleAutocomplete(interaction) {
        try {
            if (["create", "schedule", "edit"].includes(interaction.commandName)) {
                const focused = interaction.options.getFocused(true);
                if (focused.name === "maps") {
                    const query = String(focused.value || "").toLowerCase();
                    const entries = Object.entries(Config_1.Scenes)
                        .filter(([n]) => n.toLowerCase().includes(query))
                        .slice(0, 25)
                        .map(([name, key]) => ({ name, value: key }));
                    await interaction.respond(entries);
                    return;
                }
                if (focused.name === "emotepreset") {
                    const query = String(focused.value || "").toLowerCase();
                    const terms = query.split(/[\s,&]+/).filter((t) => t.length > 0);
                    const filtered = this.emoteCombinations
                        .filter((c) => {
                        const nameLower = c.name.toLowerCase();
                        if (terms.length === 0)
                            return true;
                        return terms.every((t) => nameLower.includes(t));
                    })
                        .slice(0, 25);
                    await interaction.respond(filtered);
                    return;
                }
            }
        }
        catch (error) { }
    }
    static async handleCommand(interaction) {
        if (!interaction.inGuild() ||
            !this.memberHasRole(interaction, AllowedRoleId)) {
            await interaction.reply({
                content: "Voce nao tem permissao para usar comandos.",
                ephemeral: true,
            });
            return;
        }
        const cmd = interaction.commandName;
        const user = interaction.user?.tag ?? interaction.user?.id ?? "unknown";
        (0, Logger_1.msg)(`[cmd] ${user} usou /${cmd}`);
        switch (cmd) {
            case "create":
                await this.handleCreate(interaction);
                break;
            case "schedule":
                await this.handleSchedule(interaction);
                break;
            case "start":
                await this.handleStart(interaction);
                break;
            case "list":
                await this.handleList(interaction);
                break;
            case "delete":
                await this.handleDelete(interaction);
                break;
            case "edit":
                await this.handleEdit(interaction);
                break;
            case "emoteslist":
                await this.handleEmotesList(interaction);
                break;
            case "presets":
                await this.handlePresets(interaction);
                break;
            case "invitetour":
                await this.handleInviteTour(interaction);
                break;
            case "wo":
                await this.handleWO(interaction);
                break;
            case "resetranking":
                await this.handleResetRanking(interaction);
                break;
            case "addtorneio":
                await this.handleAlterTorneio(interaction, "add");
                break;
            case "removertorneio":
                await this.handleAlterTorneio(interaction, "remove");
                break;
        }
    }
    static memberHasRole(interaction, roleId) {
        const member = interaction.member;
        if (!member)
            return false;
        if (Array.isArray(member.roles)) {
            return member.roles.includes(roleId);
        }
        const roles = member.roles;
        return roles?.cache?.has(roleId) ?? false;
    }
    static parseEmotes(emotesInput) {
        return emotesInput
            .split(",")
            .map((e) => {
            const trimmed = e.trim();
            const emoteId = Config_1.Emotes[trimmed];
            if (emoteId !== undefined) {
                return emoteId;
            }
            const parsed = parseInt(trimmed);
            return isNaN(parsed) ? null : parsed;
        })
            .filter((id) => id !== null);
    }
    static parseUserIds(raw) {
        if (!raw)
            return [];
        const tokens = raw.split(/[\s,;]+/);
        const unique = new Set();
        for (const token of tokens) {
            const trimmed = token.trim();
            if (!trimmed)
                continue;
            const normalized = trimmed.replace(/[<@!>]/g, "").trim();
            if (normalized)
                unique.add(normalized);
        }
        return Array.from(unique);
    }
    static resolveEmotePresetValue(raw) {
        if (!raw)
            return [];
        const trimmed = raw.trim();
        if (!trimmed)
            return [];
        const numeric = Number(trimmed);
        if (Number.isFinite(numeric))
            return [numeric];
        const match = this.emoteCombinations.find((c) => c.name.toLowerCase() === trimmed.toLowerCase());
        if (match) {
            const parsed = Number(match.value);
            if (Number.isFinite(parsed))
                return [parsed];
        }
        return [];
    }
    static getEmoteNames(emoteIds) {
        return emoteIds
            .map((id) => {
            if (id === 0)
                return "All Emotes";
            const name = Object.keys(Config_1.Emotes).find((key) => Config_1.Emotes[key] === id);
            return name || `ID:${id}`;
        })
            .join(", ");
    }
    static resolveEmbedColor(input, fallback) {
        const raw = (input ?? "").trim();
        const match = /^#?([0-9a-fA-F]{6})([0-9a-fA-F]{2})?$/.exec(raw);
        const hex = match ? match[1] : fallback.replace("#", "");
        return parseInt(hex, 16);
    }
    static calculateBracketRounds(teams) {
        if (!Number.isFinite(teams) || teams <= 1)
            return 1;
        const rounds = Math.log2(teams);
        if (!Number.isFinite(rounds))
            return 1;
        return Math.max(1, Math.round(rounds));
    }
    static parseTimeOfDay(s) {
        const match = /^(\d{1,2}):(\d{2})$/.exec(s.trim());
        if (!match)
            throw new Error("formato de hora invalido, use HH:mm");
        const hours = parseInt(match[1], 10);
        const minutes = parseInt(match[2], 10);
        if (isNaN(hours) ||
            isNaN(minutes) ||
            hours < 0 ||
            hours > 23 ||
            minutes < 0 ||
            minutes > 59) {
            throw new Error("hora invalida");
        }
        return { hours, minutes };
    }
    static parseDateOnly(s) {
        if (!s)
            return null;
        const raw = s.trim();
        let match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
        if (match) {
            const year = parseInt(match[1], 10);
            const month = parseInt(match[2], 10);
            const day = parseInt(match[3], 10);
            if (!this.isValidDateParts(year, month, day)) {
                throw new Error("data invalida");
            }
            return { year, month: month - 1, day };
        }
        match = /^(\d{2})\/(\d{2})\/(\d{2}|\d{4})$/.exec(raw);
        if (match) {
            const day = parseInt(match[1], 10);
            const month = parseInt(match[2], 10);
            let year = parseInt(match[3], 10);
            if (match[3].length === 2)
                year += 2000;
            if (!this.isValidDateParts(year, month, day)) {
                throw new Error("data invalida");
            }
            return { year, month: month - 1, day };
        }
        throw new Error("formato de data invalido, use YYYY-MM-DD ou DD/MM/YY");
    }
    static isValidDateParts(year, month, day) {
        if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(day)) {
            return false;
        }
        if (month < 1 || month > 12)
            return false;
        if (day < 1 || day > 31)
            return false;
        const maxDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
        return day <= maxDay;
    }
    static toSaoPauloParts(date) {
        const sp = new Date(date.getTime() + this.SAO_PAULO_OFFSET_MS);
        return {
            year: sp.getUTCFullYear(),
            month: sp.getUTCMonth(),
            day: sp.getUTCDate(),
            hours: sp.getUTCHours(),
            minutes: sp.getUTCMinutes(),
        };
    }
    static buildSaoPauloDate(dateParts, timeOfDay) {
        const utcMs = Date.UTC(dateParts.year, dateParts.month, dateParts.day, timeOfDay.hours, timeOfDay.minutes, 0, 0) - this.SAO_PAULO_OFFSET_MS;
        return new Date(utcMs);
    }
    static async handleEmotesList(interaction) {
        try {
            await interaction.deferReply({ ephemeral: true });
            const lines = Config_1.SpecialEmotesNames.map((name) => {
                const id = Config_1.Emotes[name];
                const emoji = Config_1.EmoteEmojis?.[name];
                const prefix = emoji ? `${emoji} ` : "";
                return `${prefix}${name} - ${id}`;
            });
            const embed = new discord_js_1.EmbedBuilder()
                .setTitle("emotes especiais")
                .setColor(0xf81616)
                .setDescription(lines.join("\n"))
                .setTimestamp();
            await interaction.editReply({ embeds: [embed] });
        }
        catch (error) {
            console.error("emoteslist error:", error);
            const errorMessage = error instanceof Error ? error.message : String(error);
            await interaction.editReply({ content: `falhou: ${errorMessage}` });
        }
    }
    static getPresetConfig(presetKey) {
        const blockDashMap = Config_1.Scenes["Block Dash"] || "level19_block";
        const punchOnly = Config_1.Emotes["Punch Only"];
        if (punchOnly == null)
            return null;
        const base = {
            maps: [blockDashMap],
            disabledEmotes: [punchOnly],
        };
        switch (presetKey) {
            case "1v1_blockdash_punch":
                return { name: "1v1 Block Dash Only Punch", party: 1, ...base };
            case "2v2_blockdash_punch":
                return { name: "2v2 Block Dash Only Punch", party: 2, ...base };
            default:
                return null;
        }
    }
    static async handlePresets(interaction) {
        try {
            const deferred = await this.safeDefer(interaction, "presets");
            if (!deferred)
                return;
            const presetKey = interaction.options.getString("preset", true);
            const tournamentName = interaction.options.getString("name", true);
            const max = interaction.options.getInteger("players", true);
            const startMinutes = interaction.options.getInteger("start") || 10;
            const region = interaction.options.getString("region", true);
            const img = interaction.options.getString("image") ||
                "https://cdn.discordapp.com/icons/1438984311373172748/e229d29ee50d2819e6bfa94192e39a3e.png?size=2048?ex=697adede&is=69798d5e&hm=e01013b73567b4edc185f8d12e4c415d15c9728f80737b7fceeb27ef73d697cd";
            const preset = this.getPresetConfig(presetKey);
            if (!preset) {
                await this.safeEditReply(interaction, { content: "preset invalido" }, "presets");
                return;
            }
            const party = preset.party;
            const maps = preset.maps;
            const disabledEmotes = preset.disabledEmotes;
            const phaseType = 2;
            const rounds = this.calculateBracketRounds(max);
            const computedMaxTeams = max;
            const computedMaxInvites = max * party;
            const fee = 0;
            const prizes = this.calculatePrizes(fee, computedMaxInvites, party);
            const totalPrize = prizes.reduce((sum, prize) => sum + prize.amount, 0);
            const phases = [
                {
                    PhaseType: phaseType,
                    IsPhase: false,
                    RoundCount: rounds,
                    MaxTeams: computedMaxTeams,
                    GroupCount: 1,
                    Maps: maps,
                },
            ];
            const id = Date.now().toString();
            const startTime = new Date(Date.now() + startMinutes * 60000);
            const existingType1 = await Tournament_1.Tournament.exists({ TournamentType: 1 });
            const tournamentType = existingType1 ? 2 : 1;
            const normalizedImg = this.normalizeImageUrl(img);
            await (0, Database_1.CreateTournament)({
                CurrentInvites: 0,
                MaxInvites: computedMaxInvites,
                TournamentId: id,
                TournamentName: tournamentName,
                TournamentImage: normalizedImg,
                TournamentColor: "#008cffff",
                StartTime: startTime,
                SignupStart: new Date(),
                EntryFee: fee,
                PrizepoolId: (0, Extensions_1.GeneratePrizepoolId)().toString(),
                PartySize: party,
                Status: 1,
                TournamentType: tournamentType,
                Phases: phases,
                Region: region,
                RoundCount: rounds,
                CurrentPhaseId: 0,
                MinPlayersPerMatch: 2,
                MaxPlayersPerMatch: 2,
                Prizes: prizes,
                Properties: {
                    IsInvitationOnly: false,
                    InvitedIds: [],
                    DisabledEmotes: disabledEmotes,
                    AdminIds: [],
                    StreamURL: "https://discord.gg/.gg/sghit",
                },
            });
            const embed = new discord_js_1.EmbedBuilder()
                .setTitle("criado")
                .setColor(0xee1313)
                .setDescription(`**${tournamentName}**`)
                .addFields({ name: "id", value: `\`${id}\``, inline: false }, { name: "preset", value: preset.name, inline: true }, { name: "max", value: computedMaxInvites.toString(), inline: true }, { name: "party", value: party.toString(), inline: true }, { name: "regiao", value: region.toUpperCase(), inline: true }, { name: "tipo", value: "bracket", inline: true }, { name: "rodadas", value: rounds.toString(), inline: true }, {
                name: "premiacao total",
                value: `$${totalPrize.toLocaleString()}`,
                inline: true,
            }, { name: "premios", value: `${prizes.length} posicoes`, inline: true }, {
                name: "comeca",
                value: `<t:${Math.floor(startTime.getTime() / 1000)}:R>`,
                inline: false,
            })
                .setTimestamp();
            if (disabledEmotes.length > 0) {
                embed.addFields({
                    name: "emotes desativados",
                    value: this.getEmoteNames(disabledEmotes),
                    inline: false,
                });
            }
            await this.safeEditReply(interaction, { embeds: [embed] }, "presets");
        }
        catch (error) {
            console.error("presets error:", error);
            await this.safeEditReply(interaction, {
                content: `falhou: ${error instanceof Error ? error.message : String(error)}`,
            }, "presets");
        }
    }
    static nextOccurrence(baseDate, timeOfDay) {
        const now = new Date();
        const day = baseDate ??
            (() => {
                const sp = this.toSaoPauloParts(now);
                return { year: sp.year, month: sp.month, day: sp.day };
            })();
        let target = this.buildSaoPauloDate(day, timeOfDay);
        if (target.getTime() <= now.getTime()) {
            target = new Date(target.getTime() + this.DAY_MS);
        }
        return target;
    }
    static async safeDefer(interaction, label) {
        try {
            await interaction.deferReply({ ephemeral: true });
            return true;
        }
        catch (error) {
            console.error(`${label} defer failed:`, error);
            return false;
        }
    }
    static async safeEditReply(interaction, payload, label) {
        try {
            if (interaction.deferred || interaction.replied) {
                await interaction.editReply(payload);
                return;
            }
            await interaction.reply({ ...payload, ephemeral: true });
        }
        catch (error) {
            console.error(`${label} reply failed:`, error);
        }
    }
    static async sendLog(embed) {
        const uri = process.env.LOG_WEBHOOK_URI || "";
        if (!uri)
            return;
        try {
            const res = await fetch(uri, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ embeds: [embed.toJSON()] }),
            });
            if (!res.ok) {
                const text = await res.text();
                console.error(`sendLog failed: ${res.status} - ${text}`);
            }
        }
        catch (error) {
            console.error("sendLog failed:", error);
        }
    }
    static calculatePrizes(entryFee, maxInvites, partySize) {
        const rawPrize = entryFee * maxInvites * partySize;
        if (rawPrize <= 0)
            return [];
        const log2 = Math.floor(Math.log2(rawPrize));
        const prizePool = Math.pow(2, log2);
        const prizes = [];
        let remaining = prizePool;
        let position = 1;
        while (remaining > 0 && position <= maxInvites) {
            const prize = Math.pow(2, Math.floor(Math.log2(remaining)));
            prizes.push({ amount: prize, position: position });
            remaining -= prize;
            position++;
        }
        return prizes;
    }
    static distributePrizepool(total, maxTeams) {
        if (total <= 0 || maxTeams <= 0)
            return [];
        const prizeSlots = Math.max(1, Math.floor(maxTeams / 2));
        // pesos decrescentes: 1o tem peso N, ultimo tem peso 1
        const weights = [];
        for (let i = prizeSlots; i >= 1; i--)
            weights.push(i);
        const weightSum = weights.reduce((a, b) => a + b, 0);
        const prizes = [];
        let distributed = 0;
        for (let i = 0; i < prizeSlots; i++) {
            const isLast = i === prizeSlots - 1;
            const amount = isLast
                ? total - distributed
                : Math.floor((weights[i] / weightSum) * total);
            prizes.push({ position: i + 1, amount });
            distributed += amount;
        }
        return prizes;
    }
    static async handleCreate(interaction) {
        try {
            const deferred = await this.safeDefer(interaction, "create");
            if (!deferred)
                return;
            const name = interaction.options.getString("name", true);
            const max = interaction.options.getInteger("players", true);
            const startMinutes = interaction.options.getInteger("start", true);
            const region = interaction.options.getString("region", true);
            const typeStr = interaction.options.getString("type", true);
            const party = interaction.options.getInteger("party") || 2;
            const fee = interaction.options.getInteger("fee") || 0;
            const mapsInput = interaction.options.getString("maps") || "Block Dash";
            const emotePreset = interaction.options.getString("emotepreset");
            const disabledEmotesInput = interaction.options.getString("disabledemotes");
            const img = interaction.options.getString("image") ||
                "https://cdn.discordapp.com/icons/1438984311373172748/e229d29ee50d2819e6bfa94192e39a3e.png?size=2048?ex=697adede&is=69798d5e&hm=e01013b73567b4edc185f8d12e4c415d15c9728f80737b7fceeb27ef73d697cd";
            const color = interaction.options.getString("color") || "#ee1313ff";
            const embedColor = this.resolveEmbedColor(color, "#ee1313");
            const inviteOnly = interaction.options.getBoolean("invite") || false;
            const prizepoolAmount = interaction.options.getInteger("prizepool") || 0;
            const streamUrl = interaction.options.getString("streamurl") || "";
            const normalizedImg = this.normalizeImageUrl(img);
            const phaseType = typeStr === "bracket" ? 2 : 3;
            const maps = mapsInput
                .split(/[;,]/)
                .map((m) => {
                const trimmed = m.trim();
                return Config_1.Scenes[trimmed] || trimmed;
            })
                .filter(Boolean);
            const computedMaxTeams = max;
            const computedMaxInvites = max * party;
            const rounds = phaseType === 2 ? this.calculateBracketRounds(max) : 10;
            // se prizepool foi informado, distribui pelo numero de times; senao calcula pela taxa
            const prizes = prizepoolAmount > 0
                ? this.distributePrizepool(prizepoolAmount, computedMaxTeams)
                : this.calculatePrizes(fee, computedMaxInvites, party);
            const totalPrize = prizes.reduce((sum, prize) => sum + prize.amount, 0);
            let disabledEmotes = [];
            if (emotePreset) {
                disabledEmotes = this.resolveEmotePresetValue(emotePreset);
                if (disabledEmotes.length === 0) {
                    throw new Error("emotepreset invalido, selecione um preset valido");
                }
            }
            else if (disabledEmotesInput) {
                disabledEmotes = this.parseEmotes(disabledEmotesInput);
            }
            const phases = [
                {
                    PhaseType: phaseType,
                    IsPhase: phaseType === 3,
                    RoundCount: rounds,
                    MaxTeams: computedMaxTeams,
                    GroupCount: 1,
                    Maps: maps,
                },
            ];
            const id = Date.now().toString();
            const startTime = new Date(Date.now() + startMinutes * 60000);
            const existingType1 = await Tournament_1.Tournament.exists({ TournamentType: 1 });
            const tournamentType = existingType1 ? 2 : 1;
            await (0, Database_1.CreateTournament)({
                CurrentInvites: 0,
                MaxInvites: computedMaxInvites,
                TournamentId: id,
                TournamentName: name,
                TournamentImage: normalizedImg,
                TournamentColor: color,
                StartTime: startTime,
                SignupStart: new Date(),
                EntryFee: fee,
                PrizepoolId: (0, Extensions_1.GeneratePrizepoolId)().toString(),
                PartySize: party,
                Status: 1,
                TournamentType: tournamentType,
                Phases: phases,
                Region: region,
                RoundCount: rounds,
                CurrentPhaseId: 0,
                MinPlayersPerMatch: 2,
                MaxPlayersPerMatch: 2,
                Prizes: prizes,
                Properties: {
                    IsInvitationOnly: inviteOnly,
                    InvitedIds: [],
                    DisabledEmotes: disabledEmotes,
                    AdminIds: [],
                    StreamURL: "",
                },
            });
            const embed = new discord_js_1.EmbedBuilder()
                .setTitle("criado")
                .setColor(embedColor)
                .setDescription(`**${name}**`)
                .addFields({ name: "id", value: `\`${id}\``, inline: false }, { name: "max", value: computedMaxInvites.toString(), inline: true }, { name: "party", value: party.toString(), inline: true }, { name: "regiao", value: region.toUpperCase(), inline: true }, { name: "tipo", value: typeStr, inline: true }, { name: "rodadas", value: rounds.toString(), inline: true }, { name: "taxa", value: fee.toString(), inline: true }, {
                name: "premiacao total",
                value: `$${totalPrize.toLocaleString()}`,
                inline: true,
            }, { name: "premios", value: `${prizes.length} posicoes`, inline: true }, { name: "fases", value: phases.length.toString(), inline: true }, {
                name: "comeca",
                value: `<t:${Math.floor(startTime.getTime() / 1000)}:R>`,
                inline: false,
            })
                .setTimestamp();
            if (prizes.length > 0) {
                let prizeList = prizes
                    .slice(0, 5)
                    .map((p) => `#${p.position}: $${p.amount.toLocaleString()}`)
                    .join("\n");
                if (prizes.length > 5)
                    prizeList += `\n...e mais ${prizes.length - 5}`;
                embed.addFields({
                    name: "principais premios",
                    value: prizeList,
                    inline: false,
                });
            }
            if (disabledEmotes.length > 0) {
                embed.addFields({
                    name: "emotes desativados",
                    value: this.getEmoteNames(disabledEmotes),
                    inline: false,
                });
            }
            if (streamUrl) {
                embed.addFields({ name: "stream", value: streamUrl, inline: false });
            }
            if (img)
                embed.setThumbnail(img);
            await this.sendLog(new discord_js_1.EmbedBuilder()
                .setTitle("torneio criado")
                .setColor(embedColor)
                .setDescription(`**${name}** por ${interaction.user?.tag ?? interaction.user?.id ?? "unknown"}`)
                .addFields({ name: "id", value: `\`${id}\``, inline: true }, { name: "max", value: computedMaxInvites.toString(), inline: true }, { name: "regiao", value: region.toUpperCase(), inline: true }, { name: "prizepool", value: totalPrize > 0 ? totalPrize.toLocaleString() : "nenhum", inline: true })
                .setTimestamp());
            await this.safeEditReply(interaction, { embeds: [embed] }, "create");
        }
        catch (error) {
            console.error("create error:", error);
            await this.safeEditReply(interaction, {
                content: `falhou: ${error instanceof Error ? error.message : String(error)}`,
            }, "create");
        }
    }
    static async handleSchedule(interaction) {
        try {
            await interaction.deferReply({ ephemeral: true });
            const name = interaction.options.getString("name", true);
            const max = interaction.options.getInteger("players", true);
            const createAtStr = interaction.options.getString("createat", true);
            const startAtStr = interaction.options.getString("startat", true);
            const signupDuration = interaction.options.getInteger("signupmins", true);
            const dateStr = interaction.options.getString("data") ??
                interaction.options.getString("date") ??
                undefined;
            const region = interaction.options.getString("region", true);
            const typeStr = interaction.options.getString("type", true);
            const party = interaction.options.getInteger("party") || 2;
            const fee = interaction.options.getInteger("fee") || 0;
            const mapsInput = interaction.options.getString("maps") || "Block Dash";
            const emotePreset = interaction.options.getString("emotepreset");
            const disabledEmotesInput = interaction.options.getString("disabledemotes");
            const img = interaction.options.getString("image") ||
                "https://cdn.discordapp.com/icons/1438984311373172748/e229d29ee50d2819e6bfa94192e39a3e.png?size=2048?ex=697adede&is=69798d5e&hm=e01013b73567b4edc185f8d12e4c415d15c9728f80737b7fceeb27ef73d697cd";
            const color = interaction.options.getString("color") || "#ef2020ff";
            const embedColor = this.resolveEmbedColor(color, "#ef2020");
            const inviteOnly = interaction.options.getBoolean("invite") || false;
            const streamUrl = interaction.options.getString("streamurl") || "";
            const phaseType = typeStr === "bracket" ? 2 : 3;
            const maps = mapsInput
                .split(/[;,]/)
                .map((m) => {
                const trimmed = m.trim();
                return Config_1.Scenes[trimmed] || trimmed;
            })
                .filter(Boolean);
            const computedMaxTeams = max;
            const computedMaxInvites = max * party;
            const rounds = phaseType === 2 ? this.calculateBracketRounds(max) : 10;
            let disabledEmotes = [];
            if (emotePreset) {
                disabledEmotes = this.resolveEmotePresetValue(emotePreset);
                if (disabledEmotes.length === 0) {
                    throw new Error("emotepreset invalido, selecione um preset valido");
                }
            }
            else if (disabledEmotesInput) {
                disabledEmotes = this.parseEmotes(disabledEmotesInput);
            }
            const phases = [
                {
                    PhaseType: phaseType,
                    IsPhase: phaseType === 3,
                    RoundCount: rounds,
                    MaxTeams: computedMaxTeams,
                    GroupCount: 1,
                    Maps: maps,
                },
            ];
            const createTOD = this.parseTimeOfDay(createAtStr);
            const startTOD = this.parseTimeOfDay(startAtStr);
            const baseDate = this.parseDateOnly(dateStr);
            const creationDate = this.nextOccurrence(baseDate, createTOD);
            const creationParts = this.toSaoPauloParts(creationDate);
            let startAbs = this.buildSaoPauloDate({
                year: creationParts.year,
                month: creationParts.month,
                day: creationParts.day,
            }, startTOD);
            if (startAbs.getTime() < creationDate.getTime()) {
                startAbs = new Date(startAbs.getTime() + this.DAY_MS);
            }
            const signupAbs = new Date(startAbs.getTime() - signupDuration * 60000);
            if (signupAbs.getTime() < creationDate.getTime()) {
                throw new Error("signupmins maior que o intervalo entre criacao e inicio");
            }
            const tournamentStartMinutes = Math.round((startAbs.getTime() - creationDate.getTime()) / 60000);
            const signupStartMinutes = Math.round((signupAbs.getTime() - creationDate.getTime()) / 60000);
            const existingType1 = await Tournament_1.Tournament.exists({ TournamentType: 1 });
            const tournamentType = existingType1 ? 2 : 1;
            const template = {
                CurrentInvites: 0,
                MaxInvites: computedMaxInvites,
                TournamentId: Date.now().toString(),
                TournamentName: name,
                TournamentImage: img,
                TournamentColor: color,
                StartTime: new Date(),
                SignupStart: new Date(),
                EntryFee: fee,
                PrizepoolId: (0, Extensions_1.GeneratePrizepoolId)().toString(),
                PartySize: party,
                Status: 1,
                TournamentType: tournamentType,
                Phases: phases,
                Region: region,
                RoundCount: rounds,
                CurrentPhaseId: 0,
                MinPlayersPerMatch: 2,
                MaxPlayersPerMatch: 2,
                Properties: {
                    IsInvitationOnly: inviteOnly,
                    InvitedIds: [],
                    DisabledEmotes: disabledEmotes,
                    AdminIds: [],
                    StreamURL: streamUrl,
                },
            };
            const scheduleId = await Scheduler_1.TournamentScheduler.ScheduleOnce(template, creationDate, {
                signupStartMinutes,
                tournamentStartMinutes,
            });
            const embed = new discord_js_1.EmbedBuilder()
                .setTitle("agendado")
                .setColor(embedColor)
                .setDescription(`**${name}**`)
                .addFields({ name: "id do agendamento", value: `\`${scheduleId}\``, inline: false }, { name: "max", value: computedMaxInvites.toString(), inline: true }, { name: "party", value: party.toString(), inline: true }, { name: "regiao", value: region.toUpperCase(), inline: true }, { name: "tipo", value: typeStr, inline: true }, { name: "rodadas", value: rounds.toString(), inline: true }, { name: "taxa", value: fee.toString(), inline: true }, { name: "fases", value: phases.length.toString(), inline: true }, {
                name: "cria",
                value: `<t:${Math.floor(creationDate.getTime() / 1000)}:F>`,
                inline: false,
            }, {
                name: "comeca",
                value: `<t:${Math.floor(startAbs.getTime() / 1000)}:F>`,
                inline: false,
            }, {
                name: "inscricoes abrem",
                value: `<t:${Math.floor(signupAbs.getTime() / 1000)}:F>`,
                inline: false,
            })
                .setTimestamp();
            if (disabledEmotes.length > 0) {
                embed.addFields({
                    name: "emotes desativados",
                    value: this.getEmoteNames(disabledEmotes),
                    inline: false,
                });
            }
            if (img)
                embed.setThumbnail(img);
            await this.sendLog(new discord_js_1.EmbedBuilder()
                .setTitle("torneio agendado")
                .setColor(embedColor)
                .setDescription(`**${name}** por ${interaction.user?.tag ?? interaction.user?.id ?? "unknown"}`)
                .addFields({ name: "id agendamento", value: `\`${scheduleId}\``, inline: true }, { name: "regiao", value: region.toUpperCase(), inline: true }, { name: "cria", value: `<t:${Math.floor(creationDate.getTime() / 1000)}:F>`, inline: false }, { name: "comeca", value: `<t:${Math.floor(startAbs.getTime() / 1000)}:F>`, inline: false })
                .setTimestamp());
            await interaction.editReply({ embeds: [embed] });
        }
        catch (error) {
            console.error("schedule error:", error);
            const errorMessage = error instanceof Error ? error.message : String(error);
            await interaction.editReply({ content: `falhou: ${errorMessage}` });
        }
    }
    static async handleStart(interaction) {
        try {
            await interaction.deferReply({ ephemeral: true });
            const id = interaction.options.getString("id", true);
            const tournament = await Tournament_1.Tournament.findOne({ TournamentId: id });
            if (!tournament) {
                await interaction.editReply({ content: "nao encontrado" });
                return;
            }
            if (tournament.Status === Config_1.TournamentStatus.Finished) {
                await interaction.editReply({ content: "torneio finalizado" });
                return;
            }
            if (tournament.Status === Config_1.TournamentStatus.Canceled) {
                await interaction.editReply({ content: "torneio cancelado" });
                return;
            }
            const now = new Date();
            const nextMs = await (0, Properties_1.GetNextPhaseStarted)(tournament, 1);
            const nextPhase = new Date(now.getTime() + nextMs);
            const signupStart = new Date(now.getTime() - 60000);
            await Tournament_1.Tournament.updateOne({ TournamentId: id }, {
                $set: {
                    StartTime: now,
                    SignupStart: signupStart,
                    Status: Config_1.TournamentStatus.Running,
                    CurrentPhaseId: 1,
                    CurrentPhaseStarted: now,
                    NextPhaseStarted: nextPhase,
                },
            });
            const updated = await Tournament_1.Tournament.findOne({ TournamentId: id });
            if (updated) {
                await (0, GetMatches_1.GenerateBracketMatches)(updated);
            }
            const embed = new discord_js_1.EmbedBuilder()
                .setTitle("iniciado")
                .setColor(0x43b581)
                .setDescription(`torneio \`${id}\` iniciado`)
                .addFields({ name: "inicio", value: `<t:${Math.floor(now.getTime() / 1000)}:F>`, inline: false }, { name: "fase", value: "1", inline: true })
                .setTimestamp();
            await this.sendLog(new discord_js_1.EmbedBuilder()
                .setTitle("torneio iniciado")
                .setColor(0x43b581)
                .setDescription(`\`${id}\` por ${interaction.user?.tag ?? interaction.user?.id ?? "unknown"}`)
                .addFields({ name: "inicio", value: `<t:${Math.floor(now.getTime() / 1000)}:F>`, inline: false })
                .setTimestamp());
            await interaction.editReply({ embeds: [embed] });
        }
        catch (error) {
            console.error("start error:", error);
            const errorMessage = error instanceof Error ? error.message : String(error);
            await interaction.editReply({ content: `falhou: ${errorMessage}` });
        }
    }
    static async handleList(interaction) {
        try {
            const regionFilter = interaction.options.getString("region");
            const statusFilter = interaction.options.getInteger("status");
            const query = {};
            if (regionFilter)
                query.Region = regionFilter;
            if (statusFilter !== null)
                query.Status = statusFilter;
            const tournaments = await Tournament_1.Tournament.find(query)
                .limit(10)
                .sort({ StartTime: 1 });
            if (!tournaments.length) {
                await interaction.reply({ content: "nenhum torneio", ephemeral: true });
                return;
            }
            const embed = new discord_js_1.EmbedBuilder()
                .setTitle("torneios")
                .setDescription(`mostrando ${tournaments.length}`)
                .setColor(0xf81616)
                .setTimestamp();
            for (const tournament of tournaments) {
                const timestamp = Math.floor(new Date(tournament.StartTime).getTime() / 1000);
                let status = "desconhecido";
                switch (tournament.Status) {
                    case 1:
                        status = "aberto";
                        break;
                    case 2:
                        status = "fechado";
                        break;
                    case 5:
                        status = "em andamento";
                        break;
                    default:
                        status = "finalizado";
                }
                const disabledEmotesText = tournament.Properties?.DisabledEmotes?.length > 0
                    ? `\nemotes desativados: ${this.getEmoteNames(tournament.Properties.DisabledEmotes)}`
                    : "";
                embed.addFields({
                    name: `${tournament.TournamentName} [${status}]`,
                    value: `id: \`${tournament.TournamentId}\`\njogadores: ${tournament.CurrentInvites}/${tournament.MaxInvites}\nregiao: ${tournament.Region} | taxa: ${tournament.EntryFee}\ncomeca: <t:${timestamp}:R>${disabledEmotesText}`,
                    inline: false,
                });
            }
            await interaction.reply({ embeds: [embed], ephemeral: true });
        }
        catch (error) {
            console.error("list error:", error);
            await interaction.reply({ content: "falhou", ephemeral: true });
        }
    }
    static async handleDelete(interaction) {
        try {
            const id = interaction.options.getString("id", true);
            const result = await Tournament_1.Tournament.deleteOne({ TournamentId: id });
            if (result.deletedCount === 0) {
                await interaction.reply({ content: "nao encontrado", ephemeral: true });
                return;
            }
            const embed = new discord_js_1.EmbedBuilder()
                .setTitle("excluido")
                .setDescription(`excluido \`${id}\``)
                .setColor("#ff4444")
                .setTimestamp();
            const user = interaction.user?.tag ?? interaction.user?.id ?? "unknown";
            const logEmbed = new discord_js_1.EmbedBuilder()
                .setTitle("torneio excluido")
                .setColor("#ff4444")
                .addFields({ name: "id", value: `\`${id}\``, inline: true }, { name: "por", value: user, inline: true })
                .setTimestamp();
            await this.sendLog(logEmbed);
            await interaction.reply({ embeds: [embed], ephemeral: true });
        }
        catch (error) {
            console.error("delete error:", error);
            await interaction.reply({ content: "falhou", ephemeral: true });
        }
    }
    static async handleEdit(interaction) {
        try {
            const id = interaction.options.getString("id", true);
            const updates = {};
            const name = interaction.options.getString("name");
            const max = interaction.options.getInteger("max");
            const fee = interaction.options.getInteger("fee");
            const time = interaction.options.getInteger("time");
            const rounds = interaction.options.getInteger("rounds");
            const emotePreset = interaction.options.getString("emotepreset");
            const disabledEmotesInput = interaction.options.getString("disabledemotes");
            if (name)
                updates.TournamentName = name;
            if (max)
                updates.MaxInvites = max;
            if (fee !== null)
                updates.EntryFee = fee;
            if (time !== null) {
                const newStartTime = new Date(Date.now() + time * 60000);
                updates.StartTime = newStartTime;
            }
            if (rounds !== null) {
                updates.RoundCount = rounds;
                updates["Phases.0.RoundCount"] = rounds;
            }
            if (emotePreset) {
                const presetValues = this.resolveEmotePresetValue(emotePreset);
                if (presetValues.length === 0) {
                    throw new Error("emotepreset invalido, selecione um preset valido");
                }
                updates["Properties.DisabledEmotes"] = presetValues;
            }
            else if (disabledEmotesInput) {
                updates["Properties.DisabledEmotes"] = this.parseEmotes(disabledEmotesInput);
            }
            if (Object.keys(updates).length === 0) {
                await interaction.reply({ content: "sem alteracoes", ephemeral: true });
                return;
            }
            const result = await Tournament_1.Tournament.updateOne({ TournamentId: id }, { $set: updates });
            if (result.matchedCount === 0) {
                await interaction.reply({ content: "nao encontrado", ephemeral: true });
                return;
            }
            const embed = new discord_js_1.EmbedBuilder()
                .setTitle("atualizado")
                .setDescription(`atualizado \`${id}\``)
                .setColor("#43b581")
                .setTimestamp();
            for (const [key, value] of Object.entries(updates)) {
                if (key === "Properties.DisabledEmotes" && Array.isArray(value)) {
                    embed.addFields({
                        name: "emotes desativados",
                        value: this.getEmoteNames(value),
                        inline: true,
                    });
                }
                else if (key === "StartTime" && value instanceof Date) {
                    embed.addFields({
                        name: "novo inicio",
                        value: `<t:${Math.floor(value.getTime() / 1000)}:R>`,
                        inline: true,
                    });
                }
                else if (key === "Phases.0.RoundCount") {
                    // skip, already shown via RoundCount
                }
                else {
                    embed.addFields({
                        name: key,
                        value: String(value),
                        inline: true,
                    });
                }
            }
            const user = interaction.user?.tag ?? interaction.user?.id ?? "unknown";
            await this.sendLog(new discord_js_1.EmbedBuilder()
                .setTitle("torneio editado")
                .setColor("#43b581")
                .setDescription(`\`${id}\` por ${user}`)
                .addFields(...embed.data.fields ?? [])
                .setTimestamp());
            await interaction.reply({ embeds: [embed], ephemeral: true });
        }
        catch (error) {
            console.error("edit error:", error);
            await interaction.reply({ content: "falhou", ephemeral: true });
        }
    }
    static async handleInviteTour(interaction) {
        try {
            const deferred = await this.safeDefer(interaction, "invitetour");
            if (!deferred)
                return;
            const tournamentId = interaction.options.getString("tourid", true);
            const userIdsRaw = interaction.options.getString("userid", true);
            const userIds = this.parseUserIds(userIdsRaw);
            if (!userIds.length) {
                await this.safeEditReply(interaction, { content: "nenhum userid valido informado" }, "invitetour");
                return;
            }
            const tournament = await Tournament_1.Tournament.findOne({ TournamentId: tournamentId });
            if (!tournament) {
                await this.safeEditReply(interaction, { content: "torneio nao encontrado" }, "invitetour");
                return;
            }
            const invitedIds = tournament.Properties?.InvitedIds || [];
            const existing = new Set(invitedIds.map((id) => String(id)));
            const toAdd = userIds.filter((id) => !existing.has(id));
            const already = userIds.filter((id) => existing.has(id));
            if (toAdd.length > 0) {
                await Tournament_1.Tournament.updateOne({ TournamentId: tournamentId }, { $addToSet: { "Properties.InvitedIds": { $each: toAdd } } });
            }
            const totalInvited = existing.size + toAdd.length;
            const embed = new discord_js_1.EmbedBuilder()
                .setTitle("convites atualizados")
                .setColor(0x43b581)
                .setDescription(`torneio \`${tournamentId}\` atualizado`)
                .addFields({ name: "adicionados", value: toAdd.length.toString(), inline: true }, { name: "ja convidados", value: already.length.toString(), inline: true }, { name: "total convidados", value: totalInvited.toString(), inline: true })
                .setTimestamp();
            if (!tournament.Properties?.IsInvitationOnly) {
                embed.addFields({
                    name: "aviso",
                    value: "torneio nao esta como somente convite",
                    inline: false,
                });
            }
            if (toAdd.length > 0 && toAdd.length <= 10) {
                embed.addFields({
                    name: "ids adicionados",
                    value: toAdd.join(", "),
                    inline: false,
                });
            }
            await this.safeEditReply(interaction, { embeds: [embed] }, "invitetour");
        }
        catch (error) {
            console.error("invitetour error:", error);
            await this.safeEditReply(interaction, { content: "falhou" }, "invitetour");
        }
    }
    static async handleWO(interaction) {
        try {
            const deferred = await this.safeDefer(interaction, "wo");
            if (!deferred)
                return;
            const tournamentId = interaction.options.getString("tourid", true);
            const playerId = interaction.options.getString("playerid", true);
            const [tournament, user] = await Promise.all([
                Tournament_1.Tournament.findOne({ TournamentId: tournamentId }),
                BackboneUser_1.BackboneUser.findOne({ UserId: playerId }),
            ]);
            if (!tournament) {
                await this.safeEditReply(interaction, { content: "torneio nao encontrado" }, "wo");
                return;
            }
            if (!user) {
                await this.safeEditReply(interaction, { content: "jogador nao encontrado" }, "wo");
                return;
            }
            const tournamentData = user.Tournaments.get(tournamentId);
            if (!tournamentData?.SignedUp) {
                await this.safeEditReply(interaction, { content: "jogador nao inscrito neste torneio" }, "wo");
                return;
            }
            if (!tournamentData.UserMatch) {
                await this.safeEditReply(interaction, { content: "jogador nao tem match ativa" }, "wo");
                return;
            }
            const activeMatch = await Matches_1.Match.findOne({ id: tournamentData.UserMatch.id });
            if (!activeMatch) {
                await this.safeEditReply(interaction, { content: "nenhuma match ativa encontrada para este jogador" }, "wo");
                return;
            }
            const roundId = activeMatch.roundid;
            const matchId = activeMatch.id;
            const phaseId = tournament.CurrentPhaseId || 1;
            // Marca o player como vencedor na match sem alterar o oponente
            const playerTeamId = activeMatch.users.find((u) => u["@user-id"] === playerId)?.["@team-id"];
            if (playerTeamId) {
                for (const u of activeMatch.users) {
                    if (u["@team-id"] === playerTeamId) {
                        u["@match-winner"] = "1";
                        u["@match-points"] = "1";
                        u["@team-score"] = "1";
                    }
                    // oponente NÃO é tocado — sem KnockedOut, sem alterar seus dados
                }
            }
            // Fecha a match
            activeMatch.status = Config_2.TournamentMatchStatus.Closed;
            await activeMatch.save();
            const matchCopy = {
                id: activeMatch.id,
                secret: activeMatch.secret,
                deadline: activeMatch.deadline,
                matchid: activeMatch.matchid,
                phaseid: activeMatch.phaseid,
                groupid: activeMatch.groupid,
                roundid: activeMatch.roundid,
                playedgamecount: activeMatch.playedgamecount,
                status: activeMatch.status,
                tournamentid: activeMatch.tournamentid,
                users: activeMatch.users,
            };
            // Busca próxima match do player no próximo round
            const nextRound = roundId + 1;
            const nextMatch = await Matches_1.Match.findOne({
                tournamentid: tournamentId,
                phaseid: phaseId,
                roundid: nextRound,
                groupid: activeMatch.groupid,
                "users.@user-id": playerId,
                status: { $nin: [Config_2.TournamentMatchStatus.Closed, Config_2.TournamentMatchStatus.GameFinished] },
            }).lean();
            const nextMatchCopy = nextMatch ? {
                id: nextMatch.id,
                secret: nextMatch.secret,
                deadline: nextMatch.deadline,
                matchid: nextMatch.matchid,
                phaseid: nextMatch.phaseid,
                groupid: nextMatch.groupid,
                roundid: nextMatch.roundid,
                playedgamecount: nextMatch.playedgamecount,
                status: nextMatch.status,
                tournamentid: nextMatch.tournamentid,
                users: nextMatch.users,
            } : null;
            // Atualiza o player: move match atual para histórico, seta próxima match
            await BackboneUser_1.BackboneUser.updateOne({ UserId: playerId, [`Tournaments.${tournamentId}`]: { $exists: true } }, {
                $set: { [`Tournaments.${tournamentId}.UserMatch`]: nextMatchCopy },
                $push: { [`Tournaments.${tournamentId}.UserMatches`]: matchCopy },
            });
            const executor = interaction.user?.tag ?? interaction.user?.id ?? "unknown";
            const embed = new discord_js_1.EmbedBuilder()
                .setTitle("wo aplicado")
                .setColor(0x43b581)
                .addFields({ name: "torneio", value: `\`${tournamentId}\``, inline: true }, { name: "jogador", value: playerId, inline: true }, { name: "match", value: `\`${matchId}\``, inline: true }, { name: "round", value: roundId.toString(), inline: true }, { name: "proximo round", value: nextMatchCopy ? nextRound.toString() : "nenhum (ultimo round)", inline: true })
                .setTimestamp();
            await this.sendLog(new discord_js_1.EmbedBuilder()
                .setTitle("wo aplicado")
                .setColor(0x43b581)
                .setDescription(`por ${executor}`)
                .addFields({ name: "torneio", value: `\`${tournamentId}\``, inline: true }, { name: "jogador", value: playerId, inline: true }, { name: "round", value: roundId.toString(), inline: true })
                .setTimestamp());
            await this.safeEditReply(interaction, { embeds: [embed] }, "wo");
        }
        catch (error) {
            console.error("wo error:", error);
            await this.safeEditReply(interaction, { content: `falhou: ${error instanceof Error ? error.message : String(error)}` }, "wo");
        }
    }
    static async handleResetRanking(interaction) {
        try {
            const deferred = await this.safeDefer(interaction, "resetranking");
            if (!deferred)
                return;
            const result = await BackboneUser_1.BackboneUser.updateMany({ TournamentsWon: { $gt: 0 } }, { $set: { TournamentsWon: 0 } });
            const embed = new discord_js_1.EmbedBuilder()
                .setTitle("ranking resetado")
                .setColor(0xf81616)
                .addFields({ name: "jogadores afetados", value: result.modifiedCount.toString(), inline: true })
                .setTimestamp();
            const executor = interaction.user?.tag ?? interaction.user?.id ?? "unknown";
            await this.sendLog(new discord_js_1.EmbedBuilder()
                .setTitle("ranking resetado")
                .setColor(0xf81616)
                .setDescription(`por ${executor}`)
                .addFields({ name: "jogadores afetados", value: result.modifiedCount.toString(), inline: true })
                .setTimestamp());
            await this.safeEditReply(interaction, { embeds: [embed] }, "resetranking");
        }
        catch (error) {
            console.error("resetranking error:", error);
            await this.safeEditReply(interaction, { content: `falhou: ${error instanceof Error ? error.message : String(error)}` }, "resetranking");
        }
    }
    static async handleAlterTorneio(interaction, mode) {
        const label = mode === "add" ? "addtorneio" : "removertorneio";
        try {
            const deferred = await this.safeDefer(interaction, label);
            if (!deferred)
                return;
            const userId = interaction.options.getString("userid", true).trim();
            const quantidade = interaction.options.getInteger("quantidade", true);
            const user = await BackboneUser_1.BackboneUser.findOne({ UserId: userId }).select("UserId Username TournamentsWon").lean();
            if (!user) {
                await this.safeEditReply(interaction, { content: "jogador nao encontrado" }, label);
                return;
            }
            const before = user.TournamentsWon ?? 0;
            const inc = mode === "add" ? quantidade : -quantidade;
            const after = Math.max(0, before + inc);
            await BackboneUser_1.BackboneUser.updateOne({ UserId: userId }, { $set: { TournamentsWon: after } });
            const embed = new discord_js_1.EmbedBuilder()
                .setTitle(mode === "add" ? "torneios adicionados" : "torneios removidos")
                .setColor(mode === "add" ? 0x43b581 : 0xf81616)
                .addFields({ name: "jogador", value: `${user.Username ?? userId} (\`${userId}\`)`, inline: false }, { name: "antes", value: before.toString(), inline: true }, { name: mode === "add" ? "+quantidade" : "-quantidade", value: quantidade.toString(), inline: true }, { name: "depois", value: after.toString(), inline: true })
                .setTimestamp();
            const executor = interaction.user?.tag ?? interaction.user?.id ?? "unknown";
            await this.sendLog(new discord_js_1.EmbedBuilder()
                .setTitle(mode === "add" ? "torneios adicionados" : "torneios removidos")
                .setColor(mode === "add" ? 0x43b581 : 0xf81616)
                .setDescription(`por ${executor}`)
                .addFields({ name: "jogador", value: `\`${userId}\``, inline: true }, { name: "antes", value: before.toString(), inline: true }, { name: "depois", value: after.toString(), inline: true })
                .setTimestamp());
            await this.safeEditReply(interaction, { embeds: [embed] }, label);
        }
        catch (error) {
            console.error(`${label} error:`, error);
            await this.safeEditReply(interaction, { content: `falhou: ${error instanceof Error ? error.message : String(error)}` }, label);
        }
    }
}
exports.TournamentBot = TournamentBot;
TournamentBot.SAO_PAULO_OFFSET_MS = -3 * 60 * 60 * 1000;
TournamentBot.DAY_MS = 24 * 60 * 60 * 1000;
