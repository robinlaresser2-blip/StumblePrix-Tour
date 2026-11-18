"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TournamentGetData = TournamentGetData;
const BackboneUser_1 = require("../../Models/BackboneUser");
const LPUser_1 = require("../../Models/LPUser");
const Matches_1 = require("../../Models/Matches");
const Tournament_1 = require("../../Models/Tournament");
const Config_1 = require("../Config");
const Properties_1 = require("../Settings/Properties");
const Rules_1 = require("../Settings/Rules");
const GetMatches_1 = require("./GetMatches");
const Phase_1 = require("./Internal/Phase");
const Logger_1 = require("../../Modules/Logger");
function FormatMatchDeadline(MatchData) {
    if (!MatchData)
        return null;
    if (MatchData.deadline instanceof Date) {
        MatchData.deadline = MatchData.deadline.toISOString();
    }
    const Now = new Date();
    const DeadlineDate = MatchData.deadline ? new Date(MatchData.deadline) : null;
    if (DeadlineDate && MatchData.users && MatchData.id) {
        const NoHaveCheckedIn = !MatchData.users.some((user) => user["@checked-in"] === "1");
        const DeadlinePassed = Now.getTime() > DeadlineDate.getTime();
        const NoWinner = !MatchData.users.some((user) => user["@match-winner"] === "1");
        if (NoHaveCheckedIn && DeadlinePassed && NoWinner) {
            const newDeadline = new Date(Now.getTime() + 10 * 60 * 1000);
            MatchData.deadline = newDeadline.toISOString();
            Matches_1.Match.updateOne({ id: MatchData.id }, { $set: { deadline: newDeadline } }).catch(() => { });
        }
    }
    return MatchData;
}
function summarizeMatch(MatchData) {
    if (!MatchData)
        return "none";
    const users = Array.isArray(MatchData.users) ? MatchData.users : [];
    const checkedIn = users.filter((u) => u["@checked-in"] === "1").length;
    const teamCount = new Set(users.map((u) => u["@team-id"]).filter((t) => t)).size;
    return `id=${MatchData.id} status=${MatchData.status} round=${MatchData.roundid} teams=${teamCount} users=${users.length} checkedIn=${checkedIn}`;
}
function summarizeUser(User, TournamentId) {
    if (!User)
        return "none";
    const Data = User.Tournaments.get
        ? User.Tournaments.get(TournamentId)
        : User.Tournaments?.[TournamentId];
    if (!Data)
        return `uid=${User.UserId} noData=1`;
    const partySize = Data.PartyMembers?.length ?? 0;
    const isLeader = Data.PartyMembers?.some((pm) => pm.IsPartyLeader && pm.UserId === User.UserId)
        ? 1
        : 0;
    return `uid=${User.UserId} signed=${Data.SignedUp ? 1 : 0} matchId=${Data.UserMatch?.id || "none"} partySize=${partySize} isLeader=${isLeader}`;
}
async function TournamentGetData(TournamentId, GetAll, Ready, Token) {
    const dbUpdates = [];
    const ReadyFlag = Number(Ready) === 1 ? 1 : 0;
    const GetAllFlag = Number(GetAll) === 1 ? 1 : 0;
    const [Tour, LPAccount] = await Promise.all([
        Tournament_1.Tournament.findOne({ TournamentId }),
        LPUser_1.LPUser.findOne({ AccessToken: Token }).lean(),
    ]);
    if (!Tour || !LPAccount)
        return { message: "" };
    const User = await BackboneUser_1.BackboneUser.findOne({ UserId: LPAccount.UserId });
    if (!User)
        return { message: "" };
    const Info = User.Tournaments?.get(TournamentId.toString());
    const IsSignedUp = !!Info?.SignedUp;
    const PartyUserIds = Info?.PartyMembers?.map((pm) => pm.UserId) || [];
    const UserMatchId = Info?.UserMatch?.id;
    const Phase = Tour.CurrentPhaseId || 1;
    const [SignedCount, Team, ValidateMatchData, DatabaseMatch, AllMatches] = await Promise.all([
        BackboneUser_1.BackboneUser.countDocuments({
            [`Tournaments.${TournamentId}`]: { $exists: true },
            [`Tournaments.${TournamentId}.SignedUp`]: true,
        }),
        BackboneUser_1.BackboneUser.find({ UserId: { $in: PartyUserIds } })
            .select("UserId Username")
            .lean(),
        UserMatchId
            ? Matches_1.Match.findOne({
                id: UserMatchId,
                status: {
                    $in: [
                        Config_1.TournamentMatchStatus.Closed,
                        Config_1.TournamentMatchStatus.GameFinished,
                    ],
                },
            })
                .select("id")
                .lean()
            : Promise.resolve(null),
        (0, GetMatches_1.GetUserMatch)(User, Tour),
        Matches_1.Match.find({
            tournamentid: TournamentId.toString(),
            phaseid: Phase,
            groupid: 0,
        })
            .select("roundid status")
            .lean(),
    ]);
    const ResolvedMatch = DatabaseMatch ||
        (UserMatchId
            ? await Matches_1.Match.findOne({ id: UserMatchId }).lean()
            : null);
    const Opens = new Date(Tour.SignupStart);
    const Starts = new Date(Tour.StartTime);
    const Now = new Date();
    const ForceRunning = Tour.Status === Config_1.TournamentStatus.Running || !!Tour.CurrentPhaseStarted;
    const EffectiveStarts = ForceRunning ? Now : Starts;
    const EffectiveOpens = ForceRunning
        ? new Date(Now.getTime() - 1000)
        : Opens;
    const EffectiveCloses = new Date(EffectiveStarts.getTime() - 75 * 1000);
    const IsBeforeStart = Now < EffectiveStarts;
    let Status = Config_1.TournamentStatus.NotStarted;
    if (Tour.CurrentInvites !== SignedCount) {
        Tour.CurrentInvites = SignedCount;
        dbUpdates.push(Tour.save());
    }
    (0, Logger_1.dbg)(`tournamentGetData: tid=${TournamentId} uid=${User.UserId} getAll=${GetAllFlag} ready=${ReadyFlag} signed=${Info?.SignedUp ? 1 : 0} match=${summarizeMatch(Info?.UserMatch)}`);
    (0, Logger_1.dbg)(`tournamentGetData: tid=${TournamentId} uid=${User.UserId} readyRaw=${Ready} getAllRaw=${GetAll}`);
    (0, Logger_1.dbg)(`tournamentGetData: tid=${TournamentId} uid=${User.UserId} userMatchId=${UserMatchId || "none"} dbMatch=${summarizeMatch(ResolvedMatch)}`);
    (0, Logger_1.dbg)(`tournamentGetData: tid=${TournamentId} user=${summarizeUser(User, TournamentId.toString())} phase=${Phase} signedCount=${SignedCount}`);
    if (Tour.Status !== Config_1.TournamentStatus.Canceled &&
        Tour.Status !== Config_1.TournamentStatus.Finished) {
        if (Now < EffectiveOpens) {
            Status = Config_1.TournamentStatus.NotStarted;
        }
        else if (Now <= EffectiveCloses) {
            Status = Config_1.TournamentStatus.InvitationOpen;
        }
        else if (Now < EffectiveStarts) {
            Status = Config_1.TournamentStatus.InvitationClose;
            dbUpdates.push((0, GetMatches_1.GenerateBracketMatches)(Tour));
        }
        else {
            if (!Tour.CurrentPhaseStarted) {
                Tour.CurrentPhaseId = 1;
                Tour.CurrentPhaseStarted = new Date();
                Tour.NextPhaseStarted = new Date(Date.now() + (await (0, Properties_1.GetNextPhaseStarted)(Tour)));
                dbUpdates.push(Tour.save());
            }
            Status = Config_1.TournamentStatus.Running;
            Tour.Status = Status;
            const nextPhaseDate = Tour.NextPhaseStarted;
            nextPhaseDate.setMinutes(nextPhaseDate.getMinutes() - 1);
            if (Tour.NextPhaseStarted && Now >= nextPhaseDate) {
                const CurrentPhaseId = Tour.CurrentPhaseId;
                const CurrentPhase = Tour.Phases[CurrentPhaseId - 1];
                if (CurrentPhase && CurrentPhaseId <= Tour.Phases.length) {
                    const NextPhaseId = CurrentPhaseId + 1;
                    if (Tour.Phases[NextPhaseId - 1]) {
                        const PhaseTypeNum = Number(CurrentPhase.PhaseType) ||
                            Config_1.TournamentPhaseType.SingleEliminationBracket;
                        const PhaseType = Config_1.TournamentPhaseType[PhaseTypeNum];
                        if ((PhaseType === "RoundRobin" || PhaseType === "Arena") &&
                            CurrentPhase.IsPhase &&
                            CurrentPhase.GroupCount) {
                            const Groups = CurrentPhase.GroupCount;
                            const NextMax = Tour.Phases[NextPhaseId - 1].MaxTeams || 0;
                            const PerGroup = Math.floor(NextMax / Groups);
                            for (let G = 1; G <= Groups; G++) {
                                dbUpdates.push((0, Phase_1.QualifyTop)(Tour.TournamentId.toString(), CurrentPhaseId, G, PerGroup));
                            }
                        }
                    }
                    const Delay = await (0, Properties_1.GetNextPhaseStarted)(Tour, CurrentPhaseId + 1);
                    Tour.CurrentPhaseId = CurrentPhaseId + 1;
                    Tour.CurrentPhaseStarted = new Date();
                    Tour.NextPhaseStarted = new Date(Date.now() + Delay);
                    dbUpdates.push(Tour.save());
                    dbUpdates.push((0, GetMatches_1.GenerateBracketMatches)(Tour));
                }
            }
            const IsFinalPhase = Phase === Tour.Phases.length;
            if (IsFinalPhase) {
                let LastRoundNumber = 0;
                AllMatches.forEach((MatchDoc) => {
                    if (MatchDoc.roundid > LastRoundNumber)
                        LastRoundNumber = MatchDoc.roundid;
                });
                const LastRoundMatches = AllMatches.filter((m) => m.roundid === LastRoundNumber);
                const AllLastRoundClosed = LastRoundMatches.length > 0 &&
                    LastRoundMatches.every((m) => m.status === Config_1.TournamentMatchStatus.Closed ||
                        m.status === Config_1.TournamentMatchStatus.GameFinished);
                if (AllLastRoundClosed) {
                    Tour.Status = Config_1.TournamentStatus.Finished;
                    Status = Config_1.TournamentStatus.Finished;
                    dbUpdates.push(Tour.save());
                }
            }
        }
    }
    else
        Status = Tour.Status;
    if (IsSignedUp &&
        Status === Config_1.TournamentStatus.NotStarted &&
        Now < EffectiveOpens) {
        Status = Config_1.TournamentStatus.InvitationOpen;
    }
    const RulesSettings = (0, Rules_1.GetRulesSettings)(Tour);
    let CalculatedAllowSkip = "0";
    if (Info && Now >= EffectiveStarts && !Info.KnockedOut) {
        const CurrentPhaseId = Tour.CurrentPhaseId || 1;
        if (CurrentPhaseId > 1 && CurrentPhaseId <= Tour.Phases.length) {
            const UserPosition = Info.UserPosition?.find((P) => P.phaseid === CurrentPhaseId - 1);
            if (UserPosition && UserPosition.rankposition) {
                const PreviousPhase = Tour.Phases[CurrentPhaseId - 2];
                const CurrentPhase = Tour.Phases[CurrentPhaseId - 1];
                const CurrentPhaseStarted = Tour.CurrentPhaseStarted;
                if (PreviousPhase &&
                    CurrentPhase &&
                    CurrentPhaseStarted &&
                    Now >= CurrentPhaseStarted) {
                    const UserRank = UserPosition.rankposition;
                    const UserGroupId = UserPosition.groupid || 0;
                    const PreviousGroupCount = PreviousPhase.GroupCount || 1;
                    const PassingThreshold = Math.floor(CurrentPhase.MaxTeams / PreviousGroupCount);
                    if (UserGroupId > 0 && UserRank > 0 && UserRank <= PassingThreshold) {
                        CalculatedAllowSkip = "1";
                    }
                }
            }
        }
    }
    const Response = {
        party: [],
        userPosition: [],
        userMatch: null,
        userMatches: [],
        tournamentData: [
            {
                id: Tour.TournamentId,
                type: Tour.TournamentType,
                status: Status,
                tournamenttime: Tour.StartTime.toISOString(),
                cashStatus: 0,
                cashTournament: false,
                season: 1,
                seasonpart: 1,
                invitationopens: (IsSignedUp && Now < EffectiveOpens ? Now : EffectiveOpens).toISOString(),
                invitationcloses: EffectiveCloses.toISOString(),
                maxinvites: Tour.MaxInvites,
                partysize: Tour.PartySize,
                currentinvites: Tour.CurrentInvites,
                phasecount: Tour.Phases.length,
                roundcount: Tour.RoundCount,
                sponsorimage: "",
                sponsorname: "",
                currentphaseid: Tour.CurrentPhaseId || 0,
                currentphasestarted: Tour.CurrentPhaseStarted?.toISOString() || null,
                nextphase: Tour.NextPhaseStarted
                    ? Tour.NextPhaseStarted.toISOString()
                    : null,
                name: Tour.TournamentName,
                image: null,
                icon: Tour.TournamentImage,
                "theme-color": Tour.TournamentColor,
                data: {
                    "tournament-data": {
                        "invitation-setting": [
                            {
                                requirements: [
                                    {
                                        "custom-requirement": [
                                            {
                                                "@name": "server_region",
                                                "@value": Tour.Region.toLowerCase(),
                                            },
                                        ],
                                    },
                                ],
                            },
                        ],
                        "rules-setting": [RulesSettings],
                        "prize-setting": [(0, Rules_1.GetPrizesSettings)(Tour)],
                        "property-setting": (0, Properties_1.GetProperties)(Tour),
                        "description-data": [
                            {
                                language: [
                                    {
                                        "@code": "en",
                                        name: [{ "#text": [{ value: Tour.TournamentName }] }],
                                        policy: [{ "@url": "" }],
                                        general: [
                                            {
                                                "@main-icon": Tour.TournamentImage,
                                                "@theme-color": Tour.TournamentColor,
                                            },
                                        ],
                                    },
                                ],
                            },
                        ],
                        "sponsor-data": [{ "@name": "", "@image": "" }],
                        "stream-data": [
                            { "@stream-link": Tour.Properties.StreamURL },
                        ],
                        "winner-data": Tour.Winners?.length
                            ? [
                                {
                                    user: Tour.Winners.map((W) => ({
                                        "@user-id": W.userId,
                                        "@nick": W.nick,
                                    })),
                                },
                            ]
                            : undefined,
                    },
                },
                privateCode: null,
                inviteId: null,
                inviteAceptedAt: null,
                inviteDeclinedAt: null,
                inviteStatus: Config_1.TournamentUserStatus.Confirmed,
                invitePartyId: null,
                inviteIsPartyLeader: false,
                invitePartyCode: null,
                checkIn: true,
                prizeDelivered: null,
                userPlace: 0,
                isAdministrator: false,
                streamurl: Tour.Properties.StreamURL
            },
        ],
    };
    const IsAdmin = Tour.Properties.AdminIds.includes(User.UserId);
    const IsInviteOnly = Tour.Properties?.IsInvitationOnly;
    const IsInvited = IsInviteOnly && Tour.Properties?.InvitedIds?.includes(User.UserId);
    if (IsAdmin)
        Response.tournamentData[0].isAdministrator = true;
    if ((IsInviteOnly && IsInvited) || !IsInviteOnly)
        Response.tournamentData[0].openregistration = 0;
    if (Tour.EntryFee && Tour.EntryFee > 0) {
        Response.tournamentData[0].data["tournament-data"]["invitation-setting"].push({
            "entry-fee": [
                {
                    item: [
                        {
                            "@amount": Tour.EntryFee.toString(),
                            "@type": "10",
                            "@id": Tour.PrizepoolId?.toString() || "null",
                            "@external-id": "4",
                        },
                    ],
                },
            ],
        });
    }
    if (CalculatedAllowSkip === "1" &&
        Tour.CurrentPhaseId > 1 &&
        RulesSettings.phase[Tour.CurrentPhaseId - 2]) {
        RulesSettings.phase[Tour.CurrentPhaseId - 2]["@allow-skip"] = "1";
    }
    if (!Info?.SignedUp) {
        Response.tournamentData[0].status = Status;
        if (dbUpdates.length > 0)
            await Promise.all(dbUpdates);
        return Response;
    }
    if (IsInviteOnly && !IsInvited) {
        Info.SignedUp = false;
        Tour.CurrentInvites -= 1;
        dbUpdates.push(User.save());
        dbUpdates.push(Tour.save());
        Response.tournamentData[0].status = Status;
        if (dbUpdates.length > 0)
            await Promise.all(dbUpdates);
        return Response;
    }
    Response.tournamentData[0].inviteId = Info.InviteId?.toString() || null;
    Response.tournamentData[0].invitePartyId = Info.InviteId?.toString() || null;
    if (Tour.PartySize > 1)
        Response.tournamentData[0].invitePartyCode = Info.PartyCode || null;
    Response.tournamentData[0].inviteAceptedAt = Info.AcceptedAt.toISOString();
    Response.tournamentData[0].checkIn = true;
    if (Info.PartyMembers) {
        Response.party = Info.PartyMembers.map((PartyUser) => ({
            userId: PartyUser.UserId.toString(),
            status: PartyUser.Status || Config_1.TournamentUserStatus.Confirmed,
            checkIn: true,
            isPartyLeader: PartyUser.IsPartyLeader,
            nick: PartyUser.Username,
        }));
        if (User.Username !==
            Response.party.find((p) => p.userId === User.UserId)?.nick) {
            Info.PartyMembers = Info.PartyMembers.map((pm) => {
                const fresh = Team.find((u) => u.UserId === pm.UserId);
                return fresh ? { ...pm, Username: fresh.Username } : pm;
            });
            Response.party = Info.PartyMembers.map((PartyUser) => ({
                userId: PartyUser.UserId.toString(),
                status: PartyUser.Status || Config_1.TournamentUserStatus.Confirmed,
                checkIn: true,
                isPartyLeader: PartyUser.IsPartyLeader,
                nick: PartyUser.Username,
            }));
            dbUpdates.push(User.save());
        }
        const CurrentUser = Info.PartyMembers.find((PartyUser) => PartyUser.UserId === User.UserId);
        if (CurrentUser) {
            Response.tournamentData[0].inviteIsPartyLeader =
                CurrentUser.IsPartyLeader;
            if (Info.PartyMembers.some((any) => any.IsKicked)) {
                Response.tournamentData[0].inviteStatus =
                    Config_1.TournamentUserStatus.KickedOutByAdmin;
            }
        }
    }
    if (IsBeforeStart && ReadyFlag === 0) {
        Response.tournamentData[0].status = Status;
        if (dbUpdates.length > 0)
            await Promise.all(dbUpdates);
        return Response;
    }
    if (!IsBeforeStart && Info.PartyMembers?.length !== Tour.PartySize && Info.PartyMembers) {
        Info.PartyMembers.forEach((PartyUser) => (PartyUser.Status = Config_1.TournamentUserStatus.PartyNotFull));
        Response.tournamentData[0].inviteStatus = Config_1.TournamentUserStatus.PartyNotFull;
        dbUpdates.push(User.save());
    }
    Response.userPosition = Info.UserPosition || [];
    if (GetAllFlag === 0) {
        Response.party = [];
        Response.tournamentData = [];
    }
    (0, Logger_1.dbg)(`tournamentGetData: tid=${TournamentId} uid=${User.UserId} times now=${Now.toISOString()} opens=${EffectiveOpens.toISOString()} closes=${EffectiveCloses.toISOString()} starts=${EffectiveStarts.toISOString()} beforeStart=${IsBeforeStart ? 1 : 0} status=${Status}`);
    let CurrentMatchObj = null;
    let FallbackMatch = null;
    if (!ResolvedMatch && ReadyFlag === 1) {
        FallbackMatch = await Matches_1.Match.findOne({
            tournamentid: TournamentId.toString(),
            phaseid: Phase,
            "users.@user-id": User.UserId.toString(),
            status: {
                $nin: [
                    Config_1.TournamentMatchStatus.Closed,
                    Config_1.TournamentMatchStatus.GameFinished,
                ],
            },
        })
            .sort({ roundid: 1, matchid: 1 })
            .lean();
        (0, Logger_1.dbg)(`tournamentGetData: tid=${TournamentId} uid=${User.UserId} fallbackMatch=${summarizeMatch(FallbackMatch)}`);
    }
    const ActiveMatch = ResolvedMatch || FallbackMatch;
    if (ActiveMatch) {
        CurrentMatchObj = ActiveMatch;
        Info.UserMatch = ActiveMatch;
        Response.userMatch = FormatMatchDeadline(ActiveMatch);
    }
    if (Info.UserMatch && Info.UserMatch.id && ValidateMatchData) {
        Info.UserMatch = null;
        Response.userMatch = null;
        CurrentMatchObj = null;
        dbUpdates.push(User.save());
    }
    if (Info.UserMatches?.length > 0) {
        Response.userMatches = Info.UserMatches.map((OldMatches) => FormatMatchDeadline(OldMatches));
    }
    if (ReadyFlag === 0 && Response.userMatch) {
        Info.UserMatch = ActiveMatch;
        dbUpdates.push(User.save());
    }
    if (ReadyFlag === 1 && GetAllFlag === 1 && !IsBeforeStart) {
        const PhaseConfig = Tour.Phases[Phase - 1];
        const TypeNum = Number(PhaseConfig.PhaseType) ||
            Config_1.TournamentPhaseType.SingleEliminationBracket;
        const PhaseType = Config_1.TournamentPhaseType[TypeNum];
        if (PhaseType !== "RoundRobin" && PhaseType !== "Arena") {
            const Pos = Info.UserPosition?.find((Pos) => Pos.phaseid === Phase);
            if (Pos && Pos.matchloses > 0) {
                Info.KnockedOut = true;
                dbUpdates.push(User.save());
            }
        }
        if (!Response.userMatch && !Info.KnockedOut) {
            await (0, GetMatches_1.AssignNextMatchIfNeeded)(User, Tour);
            const NewMatch = await (0, GetMatches_1.GetUserMatch)(User, Tour);
            if (NewMatch) {
                CurrentMatchObj = NewMatch;
                Info.UserMatch = NewMatch;
                Response.userMatch = FormatMatchDeadline(NewMatch);
            }
        }
    }
    if (ReadyFlag === 1 && CurrentMatchObj) {
        (0, Logger_1.dbg)(`ready-checkin: tid=${TournamentId} uid=${User.UserId} getAll=${GetAll} match=${summarizeMatch(CurrentMatchObj)}`);
        if (CurrentMatchObj.status === Config_1.TournamentMatchStatus.Closed ||
            CurrentMatchObj.status === Config_1.TournamentMatchStatus.GameFinished) {
            Response.userMatch = null;
            Info.UserMatch = null;
            CurrentMatchObj = null;
            dbUpdates.push(User.save());
            if (dbUpdates.length > 0)
                await Promise.all(dbUpdates);
            return Response;
        }
        const UserInMatch = CurrentMatchObj.users.find((MatchUser) => MatchUser["@user-id"] === User.UserId);
        if (!UserInMatch) {
            Response.userMatch = null;
            Info.UserMatch = null;
            CurrentMatchObj = null;
            dbUpdates.push(User.save());
            if (dbUpdates.length > 0)
                await Promise.all(dbUpdates);
            return Response;
        }
        const WinnerInMatch = CurrentMatchObj.users.find((MatchUser) => MatchUser["@match-winner"] === "1");
        if (WinnerInMatch) {
            const WinnerId = WinnerInMatch["@user-id"];
            const Winner = await BackboneUser_1.BackboneUser.findOne({ UserId: WinnerId });
            if (Winner) {
                await (0, GetMatches_1.Qualify)(Winner, Tour);
                if (WinnerId === User.UserId) {
                    const UpdatedUser = Winner;
                    const UpdatedInfo = UpdatedUser?.Tournaments.get(Tour.TournamentId.toString());
                    if (UpdatedInfo) {
                        const NewMatch = await (0, GetMatches_1.GetUserMatch)(UpdatedUser, Tour);
                        CurrentMatchObj = NewMatch;
                        Info.UserMatch = NewMatch;
                        Response.userMatch = NewMatch
                            ? FormatMatchDeadline(NewMatch)
                            : null;
                        dbUpdates.push(User.save());
                        if (UpdatedInfo.UserMatches?.length > 0) {
                            Response.userMatches = UpdatedInfo.UserMatches.map((HistoryMatch) => FormatMatchDeadline(HistoryMatch));
                        }
                    }
                }
            }
            if (dbUpdates.length > 0)
                await Promise.all(dbUpdates);
            return Response;
        }
        if (CurrentMatchObj.status === Config_1.TournamentMatchStatus.GameInProgress) {
            (0, Logger_1.dbg)(`checkin-blocked: tid=${TournamentId} uid=${User.UserId} match=${CurrentMatchObj.id} status=GameInProgress`);
            if (UserInMatch["@checked-in"] !== "1") {
                Response.userMatch = null;
                Info.UserMatch = null;
                dbUpdates.push(User.save());
            }
            if (dbUpdates.length > 0)
                await Promise.all(dbUpdates);
            return Response;
        }
        if (UserInMatch["@checked-in"] === "1") {
            const Configs = (0, Rules_1.GetRoundConfigs)(Tour);
            const Deadline = (0, GetMatches_1.GetMatchDeadline)(CurrentMatchObj, Tour, Configs);
            const GracePeriod = new Date(Deadline.getTime() + 5000);
            const IsPassedDeadline = Now >= GracePeriod;
            if (IsPassedDeadline) {
                const teams = new Map();
                CurrentMatchObj.users.forEach((user) => {
                    const teamId = user["@team-id"];
                    if (!teams.has(teamId)) {
                        teams.set(teamId, {
                            teamId,
                            players: [],
                            allCheckedIn: true,
                        });
                    }
                    const team = teams.get(teamId);
                    team.players.push(user);
                    if (user["@checked-in"] !== "1") {
                        team.allCheckedIn = false;
                    }
                });
                const qualifiedTeams = Array.from(teams.values()).filter((team) => team.allCheckedIn);
                if (qualifiedTeams.length === 1) {
                    const winnerTeam = qualifiedTeams[0];
                    const UpdatedUsers = CurrentMatchObj.users.map((MatchUser) => {
                        if (MatchUser["@team-id"] === winnerTeam.teamId) {
                            return {
                                ...MatchUser,
                                "@match-winner": "1",
                                "@match-points": "1",
                                "@team-score": "1",
                            };
                        }
                        return {
                            ...MatchUser,
                            "@match-winner": "0",
                            "@match-points": "0",
                            "@team-score": "0",
                        };
                    });
                    CurrentMatchObj.users = UpdatedUsers;
                    CurrentMatchObj.status = Config_1.TournamentMatchStatus.Closed;
                    if (Response.userMatch) {
                        Response.userMatch.status = Config_1.TournamentMatchStatus.Closed;
                        Response.userMatch.users = UpdatedUsers;
                    }
                    const WinnerUserId = winnerTeam.players[0]["@user-id"];
                    const WinnerUser = await BackboneUser_1.BackboneUser.findOne({
                        UserId: WinnerUserId,
                    });
                    if (WinnerUser) {
                        await (0, GetMatches_1.Qualify)(WinnerUser, Tour);
                    }
                    dbUpdates.push(Matches_1.Match.updateOne({ id: CurrentMatchObj.id }, {
                        $set: {
                            users: UpdatedUsers,
                            status: Config_1.TournamentMatchStatus.Closed,
                        },
                    }));
                    if (WinnerUserId === User.UserId) {
                        const UpdatedInfo = User?.Tournaments.get(Tour.TournamentId.toString());
                        if (UpdatedInfo) {
                            const NewMatch = await (0, GetMatches_1.GetUserMatch)(User, Tour);
                            CurrentMatchObj = NewMatch;
                            Info.UserMatch = NewMatch;
                            Response.userMatch = NewMatch
                                ? FormatMatchDeadline(NewMatch)
                                : null;
                            dbUpdates.push(User.save());
                            if (UpdatedInfo.UserMatches?.length > 0) {
                                Response.userMatches = UpdatedInfo.UserMatches.map((HistoryMatch) => FormatMatchDeadline(HistoryMatch));
                            }
                        }
                    }
                    if (dbUpdates.length > 0)
                        await Promise.all(dbUpdates);
                    return Response;
                }
                if (qualifiedTeams.length === 0) {
                    const UpdatedUsers = CurrentMatchObj.users.map((MatchUser) => ({
                        ...MatchUser,
                        "@match-winner": "0",
                        "@match-points": "0",
                        "@team-score": "0",
                    }));
                    CurrentMatchObj.users = UpdatedUsers;
                    CurrentMatchObj.status = Config_1.TournamentMatchStatus.Closed;
                    if (Response.userMatch) {
                        Response.userMatch.status = Config_1.TournamentMatchStatus.Closed;
                        Response.userMatch.users = UpdatedUsers;
                    }
                    dbUpdates.push(Matches_1.Match.updateOne({ id: CurrentMatchObj.id }, {
                        $set: {
                            users: UpdatedUsers,
                            status: Config_1.TournamentMatchStatus.Closed,
                        },
                    }));
                    if (dbUpdates.length > 0)
                        await Promise.all(dbUpdates);
                    return Response;
                }
            }
        }
        UserInMatch["@checked-in"] = "1";
        if (Response.userMatch) {
            Response.userMatch.users = CurrentMatchObj.users.map((user) => ({
                ...user,
            }));
        }
        const CheckinResult = await Matches_1.Match.updateOne({
            id: CurrentMatchObj.id,
            status: {
                $nin: [
                    Config_1.TournamentMatchStatus.Closed,
                    Config_1.TournamentMatchStatus.GameFinished,
                    Config_1.TournamentMatchStatus.GameInProgress,
                ],
            },
        }, { $set: { "users.$[elem].@checked-in": "1" } }, { arrayFilters: [{ "elem.@user-id": User.UserId.toString() }] });
        (0, Logger_1.dbg)(`checkin-update: tid=${TournamentId} uid=${User.UserId} match=${CurrentMatchObj.id} matched=${CheckinResult.matchedCount} modified=${CheckinResult.modifiedCount}`);
        if (CheckinResult.modifiedCount === 0) {
            const FallbackResult = await Matches_1.Match.updateOne({
                id: CurrentMatchObj.id,
                "users.@user-id": User.UserId.toString(),
                status: {
                    $nin: [
                        Config_1.TournamentMatchStatus.Closed,
                        Config_1.TournamentMatchStatus.GameFinished,
                        Config_1.TournamentMatchStatus.GameInProgress,
                    ],
                },
            }, { $set: { "users.$.@checked-in": "1" } });
            (0, Logger_1.dbg)(`checkin-fallback: tid=${TournamentId} uid=${User.UserId} match=${CurrentMatchObj.id} matched=${FallbackResult.matchedCount} modified=${FallbackResult.modifiedCount}`);
        }
        if (CurrentMatchObj.status === Config_1.TournamentMatchStatus.WaitingForOpponent ||
            CurrentMatchObj.status === Config_1.TournamentMatchStatus.Created) {
            const UniqueTeams = new Set(CurrentMatchObj.users
                .map((U) => U["@team-id"])
                .filter((T) => T));
            if (UniqueTeams.size === Tour.MaxPlayersPerMatch) {
                const Configs = (0, Rules_1.GetRoundConfigs)(Tour);
                const Config = Configs.get(CurrentMatchObj.roundid);
                let NewDeadline;
                if (Config) {
                    const GameCount = Config.MaxGameCount;
                    const TotalMinutes = GameCount * Config.MinGameLength;
                    const AdjustedMinutes = TotalMinutes === Config.MaxLength ? TotalMinutes - 1 : TotalMinutes;
                    const SubtractedTime = AdjustedMinutes * 60 * 1000 + 15000;
                    const CheckInTime = 5 * 60 * 1000;
                    NewDeadline = new Date(Date.now() + CheckInTime + SubtractedTime);
                }
                else {
                    NewDeadline = new Date(Date.now() + 5 * 60 * 1000);
                }
                CurrentMatchObj.status = Config_1.TournamentMatchStatus.GameReady;
                CurrentMatchObj.deadline = NewDeadline;
                if (Response.userMatch) {
                    Response.userMatch.status = Config_1.TournamentMatchStatus.GameReady;
                    Response.userMatch.deadline = NewDeadline.toISOString();
                }
                (0, Logger_1.dbg)(`match-ready: tid=${TournamentId} uid=${User.UserId} match=${CurrentMatchObj.id} teams=${UniqueTeams.size}/${Tour.MaxPlayersPerMatch}`);
                dbUpdates.push(Matches_1.Match.updateOne({
                    id: CurrentMatchObj.id,
                    status: {
                        $in: [
                            Config_1.TournamentMatchStatus.Created,
                            Config_1.TournamentMatchStatus.WaitingForOpponent,
                        ],
                    },
                }, {
                    $set: {
                        status: Config_1.TournamentMatchStatus.GameReady,
                        deadline: NewDeadline,
                    },
                }));
            }
            else if (CurrentMatchObj.status === Config_1.TournamentMatchStatus.Created &&
                UniqueTeams.size >= 1) {
                (0, Logger_1.dbg)(`match-waiting: tid=${TournamentId} uid=${User.UserId} match=${CurrentMatchObj.id} teams=${UniqueTeams.size}/${Tour.MaxPlayersPerMatch}`);
                CurrentMatchObj.status = Config_1.TournamentMatchStatus.WaitingForOpponent;
                if (Response.userMatch) {
                    Response.userMatch.status = Config_1.TournamentMatchStatus.WaitingForOpponent;
                }
                dbUpdates.push(Matches_1.Match.updateOne({
                    id: CurrentMatchObj.id,
                    status: Config_1.TournamentMatchStatus.Created,
                }, { $set: { status: Config_1.TournamentMatchStatus.WaitingForOpponent } }));
            }
        }
        dbUpdates.push(User.save());
    }
    if (Info.UserMatch && !Info.UserMatch.id) {
        const NewMatch = await (0, GetMatches_1.GetUserMatch)(User, Tour);
        if (NewMatch) {
            CurrentMatchObj = NewMatch;
            Info.UserMatch = NewMatch;
            dbUpdates.push(User.save());
        }
    }
    if (Info.KnockedOut ||
        Info.PartyMembers?.some((me) => me.UserId == User.UserId && me.IsKicked)) {
        Response.userMatch = null;
        if (Info.UserMatches?.length > 0) {
            Response.userMatches = Info.UserMatches.map((Match) => FormatMatchDeadline(Match));
        }
        Response.userPosition = Info.UserPosition || [];
    }
    if (Info.FinalPlace > 0) {
        Response.tournamentData[0].userPlace = Info.FinalPlace;
        Response.tournamentData[0].prizeDelivered = true;
    }
    if (dbUpdates.length > 0)
        await Promise.all(dbUpdates);
    return Response;
}
