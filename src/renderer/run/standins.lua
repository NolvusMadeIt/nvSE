local WD = rawget(_G, "WD_FNS")
do
  local DM = {}
  DM.__index = DM
  local function now(self) local c = self.clock if c and c.GetClockTime then return c:GetClockTime() end return GetTime() end
  local function newDur() return setmetatable({ s = 0, d = 0, m = 1 }, DM) end
  function DM:SetToDefaults() self.s, self.d, self.m, self.clock = 0, 0, 1, nil end
  DM.Reset = DM.SetToDefaults
  function DM:Assign(o) self.s, self.d, self.m, self.clock = o.s, o.d, o.m, o.clock end
  function DM:Copy() local c = newDur() c:Assign(self) return c end
  function DM:SetClock(c) self.clock = c end
  function DM:GetClock() return self.clock end
  function DM:GetClockTime() return now(self) end
  function DM:SetTimeFromStart(st, d, m) self.s, self.d, self.m = st or 0, d or 0, m or 1 end
  function DM:SetTimeFromEnd(et, d, m) m = m or 1 self.s, self.d, self.m = (et or 0) - (d or 0) / m, d or 0, m end
  function DM:SetTimeSpan(a, b) self.s, self.d, self.m = a or 0, (b or 0) - (a or 0), 1 end
  function DM:GetStartTime() return self.s end
  function DM:GetEndTime() return self.s + self.d / self.m end
  function DM:GetModRate() return self.m end
  function DM:GetTotalDuration() return self.d end
  function DM:GetElapsedDuration() local e = (now(self) - self.s) * self.m if e < 0 then e = 0 elseif e > self.d then e = self.d end return e end
  function DM:GetRemainingDuration() return self.d - self:GetElapsedDuration() end
  function DM:GetElapsedPercent() if self.d <= 0 then return 0 end return self:GetElapsedDuration() / self.d end
  function DM:GetRemainingPercent() if self.d <= 0 then return 0 end return self:GetRemainingDuration() / self.d end
  local function ev(v, curve) if curve and curve.Evaluate then return curve:Evaluate(v) end return v end
  function DM:EvaluateElapsedDuration(c) return ev(self:GetElapsedDuration(), c) end
  function DM:EvaluateRemainingDuration(c) return ev(self:GetRemainingDuration(), c) end
  function DM:EvaluateElapsedPercent(c) return ev(self:GetElapsedPercent(), c) end
  function DM:EvaluateRemainingPercent(c) return ev(self:GetRemainingPercent(), c) end
  function DM:EvaluateTotalDuration(c) return ev(self.d, c) end
  local function fmt(v) v = math.max(0, v or 0) if v >= 3600 then return string.format("%d:%02d:%02d", v / 3600, (v % 3600) / 60, v % 60) elseif v >= 60 then return string.format("%d:%02d", v / 60, v % 60) end return string.format("%.1f", v) end
  function DM:FormatElapsedDuration() return fmt(self:GetElapsedDuration()) end
  function DM:FormatRemainingDuration() return fmt(self:GetRemainingDuration()) end
  function DM:FormatTotalDuration() return fmt(self.d) end
  function DM:HasExpired() return self.d > 0 and now(self) >= self:GetEndTime() end
  function DM:HasStarted() return now(self) >= self.s end
  function DM:IsActive() return self.d > 0 and self:HasStarted() and not self:HasExpired() end
  function DM:IsZero() return self.d == 0 end
  function DM:HasSecretValues() return false end
  local CM = {} CM.__index = CM
  function CM:GetClockTime() return self.t end
  function CM:SetClockTime(t) self.t = t or 0 end
  function CM:AdvanceClockTime(d) self.t = self.t + (d or 0) end
  local du = rawget(_G, "C_DurationUtil")
  if type(du) ~= "table" then du = {} rawset(_G, "C_DurationUtil", du) end
  rawset(du, "CreateDuration", newDur)
  rawset(du, "CreateManualClock", function() return setmetatable({ t = 0 }, CM) end)
end
local A = WD_APIDEF or {}
local noop = function() end
local function nsIndex(name)
  return function(t, k)
    local f = A[name .. '.' .. k] or (type(k) == 'string' and WD_apistub and WD_apistub(name .. '.' .. k)) or noop
    rawset(t, k, f)
    return f
  end
end
for k, v in pairs(_G) do
  if type(k) == 'string' and k:sub(1, 2) == 'C_' and type(v) == 'table' then
    local mt = getmetatable(v)
    if mt and type(mt.__index) == 'function' then mt.__index = nsIndex(k)
    elseif not mt then setmetatable(v, { __index = nsIndex(k) }) end
  end
end
local gmt = getmetatable(_G)
local prevIndex = gmt and gmt.__index
setmetatable(_G, { __index = function(t, k)
  local v = prevIndex and prevIndex(t, k)
  if v ~= nil then
    if type(k) == 'string' and k:sub(1, 2) == 'C_' and type(v) == 'table' then if WD_NSFLIST then if not WD_NSFLIST[k] then return nil end else setmetatable(v, { __index = nsIndex(k) }) end end
    return v
  end
  if type(k) ~= 'string' then return nil end
  if A[k] then rawset(t, k, A[k]) return A[k] end
  if WD_lazy and WD_lazy(k) then local v = rawget(t, k) if v ~= nil then return v end end
  if k:sub(1, 2) == 'C_' and not WD_NSFLIST then
    for full in pairs(A) do
      if full:sub(1, #k + 1) == k .. '.' then local ns = setmetatable({}, { __index = nsIndex(k) }) rawset(t, k, ns) return ns end
    end
  end
end })

function WD_nsFinalize(NSF)
  local list = {}
  for ns in pairs(NSF) do list[ns] = true end
  for k, v in pairs(_G) do
    if type(k) == 'string' and k:sub(1, 2) == 'C_' and not list[k] and not (WD_KEEPNS and WD_KEEPNS[k]) then rawset(_G, k, nil) end
  end
  for ns, fns in pairs(NSF) do
    local t = rawget(_G, ns)
    if type(t) ~= 'table' then t = {} rawset(_G, ns, t) end
    for _, k in ipairs(fns) do
      if rawget(t, k) == nil then
        local full = ns .. '.' .. k
        local v = A[full]
        if v == nil then
          local r
          v = function(...) if not r then r = (WD_apistub and WD_apistub(full)) or noop end return r(...) end
        end
        rawset(t, k, v)
      end
    end
    if getmetatable(t) then setmetatable(t, nil) end
  end
  if not WD_TEXMT and UIParent and UIParent.CreateTexture then WD_TEXMT = getmetatable(UIParent:CreateTexture()) end
  WD_NSFLIST = list
end
local function def(name, f) if rawget(_G, name) == nil then _G[name] = f end end
local function defNS(ns, name, f) local t = rawget(_G, ns) if not t then t = setmetatable({}, { __index = nsIndex(ns) }) rawset(_G, ns, t) end if rawget(t, name) == nil then rawset(t, name, f) end end
local function isPlayer(u) return u == 'player' or u == UnitName('player') end
local function isTarget(u) return u == 'target' end

local sampleTarget = { name = 'Training Dummy', level = 80, health = 0.72, class = 'WARRIOR' }
local oldName, oldExists, oldLevel, oldHealth, oldHealthMax, oldClass = UnitName, UnitExists, UnitLevel, UnitHealth, UnitHealthMax, UnitClass
UnitExists = function(u) if isTarget(u) then return true end return oldExists(u) end
UnitName = function(u) if isTarget(u) then return sampleTarget.name, nil end return oldName(u) end
UnitLevel = function(u) if isTarget(u) then return sampleTarget.level end return oldLevel(u) end
UnitHealthMax = function(u) if isTarget(u) then return 1500000 end return oldHealthMax(u) end
UnitHealth = function(u) if isTarget(u) then return math.floor(1500000 * sampleTarget.health) end return oldHealth(u) end
UnitClass = function(u) if isTarget(u) then return 'Warrior', 'WARRIOR', 1 end return oldClass(u) end
UnitGUID = (function(o) return function(u) if isTarget(u) then return 'Creature-0-0000-0000-00000-31146-0000000000' end return o(u) end end)(UnitGUID)
UnitIsUnit = (function(o) return function(a, b) if isTarget(a) and isTarget(b) then return true end return o(a, b) end end)(UnitIsUnit)

def('UnitXP', function(u) return 0 end)
def('UnitXPMax', function(u) return 52300 end)
def('GetXPExhaustion', function() return nil end)
def('PetCanBeRenamed', function() return false end)
def('IsXPUserDisabled', function() return false end)
def('UnitHealthPercent', function(u, usePredicted, curve) local m = UnitHealthMax(u) if m == 0 then return 0 end local p = UnitHealth(u) / m if curve and curve.Evaluate then return curve:Evaluate(p) end return p * 100 end)
def('UnitPowerPercent', function(u, pt, usePredicted, curve) local m = UnitPowerMax(u, pt) if m == 0 then return 0 end local p = UnitPower(u, pt) / m if curve and curve.Evaluate then return curve:Evaluate(p) end return p * 100 end)
def('UnitClassification', function(u) if isTarget(u) then return 'elite' end return 'normal' end)
def('UnitCreatureFamily', function() return nil end)
def('UnitReaction', function(u, o) if isTarget(u) or isTarget(o) then return 2 end return 5 end)
def('UnitCanAttack', function(a, b) return isTarget(a) or isTarget(b) end)
def('UnitIsConnected', function(u) return UnitExists(u) end)
def('UnitIsVisible', function(u) return UnitExists(u) end)
def('UnitInRange', function(u) return true, true end)
def('UnitIsBossMob', function() return false end)
def('UnitIsGroupLeader', function() return false end)
def('UnitIsGroupAssistant', function() return false end)
def('UnitGroupRolesAssigned', function() return 'DAMAGER' end)
def('UnitPlayerControlled', function(u) return isPlayer(u) end)
def('UnitThreatSituation', function(u, m) if m and isTarget(m) then return 3 end return nil end)
def('UnitOnTaxi', function() return false end)
def('UnitAttackSpeed', function() return 2.6, nil end)
def('UnitCastingDuration', function() return nil end)
def('UnitChannelDuration', function() return nil end)
def('GetUnitName', function(u, showServer) return (UnitName(u)) end)
def('GetComboPoints', function() return 0 end)
def('GetShapeshiftForm', function() return 0 end)
def('GetNumShapeshiftForms', function() return 0 end)
def('GetShapeshiftFormInfo', function(i) return nil end)
def('GetNumSubgroupMembers', function() return 0 end)
def('GetRaidRosterInfo', function() return nil end)
def('GetPlayerFacing', function() return 0 end)
def('GetPlayerInfoByGUID', function(g) local _, c = UnitClass('player') local r, rf = UnitRace('player') return UnitClass('player'), c, r, rf, 2, UnitName('player'), GetRealmName() end)
def('GetRealmID', function() return 3683 end)
def('IsResting', function() return true end)
def('IsMouselooking', function() return false end)
def('IsMetaKeyDown', function() return false end)
def('IsModifiedClick', function() return false end)
def('IsPlayerSpell', function() return true end)
def('IsSpellKnown', function() return true end)
def('GetSpellBaseCooldown', function() return 0, 0 end)
def('GetMaxPlayerLevel', function() return 90 end)
def('GetMaxLevelForPlayerExpansion', function() return 90 end)
def('GetSpecializationInfoForClassID', function(cid, i) return 266, 'Demonology', '', 136172, 'DAMAGER', false, false end)
def('GetClassInfo', function(id) local n = { 'Warrior','Paladin','Hunter','Rogue','Priest','Death Knight','Shaman','Mage','Warlock','Monk','Druid','Demon Hunter','Evoker' } local f = { 'WARRIOR','PALADIN','HUNTER','ROGUE','PRIEST','DEATHKNIGHT','SHAMAN','MAGE','WARLOCK','MONK','DRUID','DEMONHUNTER','EVOKER' } return n[id], f[id], id end)
def('GetClassAtlas', function(c) return 'classicon-' .. string.lower(c or '') end)
defNS('C_CreatureInfo', 'GetClassInfo', function(id) local n, f = GetClassInfo(id) if n then return { className = n, classFile = f, classID = id } end end)

def('GetZoneText', function() return 'Stormwind City' end)
def('GetRealZoneText', function() return 'Stormwind City' end)
def('GetSubZoneText', function() return 'Trade District' end)
def('GetMinimapZoneText', function() return 'Trade District' end)
def('GetZonePVPInfo', function() return 'friendly' end)
def('GetInstanceInfo', function() return 'Eastern Kingdoms', 'none', 0, '', 0, 0, false, 0, 0, nil end)
def('GetNumSavedInstances', function() return 0 end)
def('GetSavedInstanceInfo', function() return nil end)
def('RequestRaidInfo', noop)

local slots = { HEADSLOT = 1, NECKSLOT = 2, SHOULDERSLOT = 3, SHIRTSLOT = 4, CHESTSLOT = 5, WAISTSLOT = 6, LEGSSLOT = 7, FEETSLOT = 8, WRISTSLOT = 9, HANDSSLOT = 10, FINGER0SLOT = 11, FINGER1SLOT = 12, TRINKET0SLOT = 13, TRINKET1SLOT = 14, BACKSLOT = 15, MAINHANDSLOT = 16, SECONDARYHANDSLOT = 17, RANGEDSLOT = 18, TABARDSLOT = 19 }
local slotTex = { [1] = 133136, [2] = 133294, [3] = 135056, [5] = 132760, [6] = 132502, [7] = 134588, [8] = 132541, [9] = 132606, [10] = 132951, [11] = 133345, [12] = 133357, [13] = 133434, [14] = 133436, [15] = 133768, [16] = 135139, [17] = 134955 }
def('GetInventorySlotInfo', function(n) local id = slots[string.upper(n or '')] return id, 136516, false end)
C_PaperDollInfo = C_PaperDollInfo or {}
C_PaperDollInfo.GetInventorySlotInfo = function(n) return (GetInventorySlotInfo(n)) end
def('GetInventoryItemID', function(u, s) if isPlayer(u) and slotTex[s] then return 200000 + s end end)
def('GetInventoryItemTexture', function(u, s) if isPlayer(u) then return slotTex[s] end end)
def('GetInventoryItemQuality', function(u, s) if isPlayer(u) and slotTex[s] then return 4 end end)
def('GetInventoryItemLink', function(u, s) if isPlayer(u) and slotTex[s] then return '|cffa335ee|Hitem:' .. (200000 + s) .. '::::::::80:::::|h[Sample Item]|h|r' end end)
def('GetInventoryItemDurability', function(u, s) if slotTex[s] and s ~= 2 and s ~= 11 and s ~= 12 and s ~= 13 and s ~= 14 then return 82, 100 end end)

def('GetWatchedFactionInfo', function() return 'Council of Dornogal', 5, 0, 21000, 14250, 2590 end)
defNS('C_Reputation', 'GetWatchedFactionData', function() return { factionID = 2590, name = 'Council of Dornogal', reaction = 5, currentReactionThreshold = 0, nextReactionThreshold = 21000, currentStanding = 14250 } end)
def('GetGuildInfo', function(u) if isPlayer(u) then return 'Nolvus', 'Member', 4, nil end end)
def('GetNumGuildMembers', function() return 0, 0, 0 end)
def('GetGuildRosterInfo', function() return nil end)
def('BNGetNumFriends', function() return 0, 0 end)
defNS('C_FriendList', 'GetNumFriends', function() return 0 end)
defNS('C_FriendList', 'GetNumOnlineFriends', function() return 0 end)
defNS('C_FriendList', 'GetFriendInfoByIndex', function() return nil end)
def('GetChannelList', function() return 1, 'General', false, 2, 'Trade', false end)
def('GetChannelName', function(id) if id == 1 or id == 'General' then return 1, 'General - Stormwind City' elseif id == 2 or id == 'Trade' then return 2, 'Trade - City' end return 0 end)
def('GetChatWindowInfo', function(i) i = tonumber(i) or 0 return ({ 'General', 'Combat Log', 'Voice' })[i] or '', 14, 0, 0, 0, 1, i >= 1 and i <= 2, false, (i >= 1 and i <= 3) and i or nil, false end)
def('GetChatWindowChannels', function() return 'General', 0, 'Trade', 0 end)
def('Ambiguate', function(n) return (tostring(n or ''):gsub('%-.*$', '')) end)

def('GetMoneyString', function(m, sep)
  m = m or 0 local g, s, c = math.floor(m / 10000), math.floor(m / 100) % 100, m % 100
  local out = {}
  if g > 0 then out[#out + 1] = BreakUpLargeNumbers(g) .. '|TInterface\\MoneyFrame\\UI-GoldIcon:0:0:2:0|t' end
  if s > 0 then out[#out + 1] = s .. '|TInterface\\MoneyFrame\\UI-SilverIcon:0:0:2:0|t' end
  if c > 0 or #out == 0 then out[#out + 1] = c .. '|TInterface\\MoneyFrame\\UI-CopperIcon:0:0:2:0|t' end
  return table.concat(out, ' ')
end)
def('BreakUpLargeNumbers', function(n) local s = tostring(math.floor(n or 0)) local r = s:reverse():gsub('(%d%d%d)', '%1,'):reverse() return (r:gsub('^,', '')) end)
def('AbbreviateNumbers', function(n) n = n or 0 if n >= 1e9 then return string.format('%.1fB', n / 1e9) elseif n >= 1e6 then return string.format('%.1fM', n / 1e6) elseif n >= 1e3 then return string.format('%.1fK', n / 1e3) end return tostring(math.floor(n)) end)
def('AbbreviateLargeNumbers', AbbreviateNumbers)
def('SecondsToTime', function(s) s = math.floor(s or 0) local h, m = math.floor(s / 3600), math.floor(s / 60) % 60 if h > 0 then return h .. ' Hr ' .. m .. ' Min' elseif m > 0 then return m .. ' Min ' .. (s % 60) .. ' Sec' end return s .. ' Sec' end)
def('SecondsToTimeAbbrev', function(s) s = s or 0 if s >= 86400 then return '%dd', math.ceil(s / 86400) elseif s >= 3600 then return '%dh', math.ceil(s / 3600) elseif s >= 60 then return '%dm', math.ceil(s / 60) end return '%d', math.floor(s) end)
def('SecondsToClock', function(s) s = math.floor(s or 0) local h = math.floor(s / 3600) if h > 0 then return string.format('%d:%02d:%02d', h, math.floor(s / 60) % 60, s % 60) end return string.format('%d:%02d', math.floor(s / 60), s % 60) end)
def('FormatShortDate', function(d, m, y) return string.format('%d/%d/%02d', m, d, (y or 0) % 100) end)
def('CreateVector2D', function(x, y) return { x = x, y = y, GetXY = function(self) return self.x, self.y end, SetXY = function(self, a, b) self.x, self.y = a, b end } end)
def('GetPhysicalScreenSize', function() return GetScreenWidth(), GetScreenHeight() end)
def('GetAddOnMemoryUsage', function() return 2048 end)
def('UpdateAddOnMemoryUsage', noop)
def('GetCurrentKeyBoardFocus', function() return nil end)
def('Screenshot', noop)

def('GetBindingKey', function() return nil end)
def('GetBindingAction', function() return '' end)
def('GetBindingText', function(k) return k or '' end)
def('GetCurrentBindingSet', function() return 1 end)
def('SetBinding', function() return true end)
def('SaveBindings', noop)
def('SetOverrideBindingClick', noop)
def('ClearOverrideBindings', noop)

local actionTex = { 136197, 136186, 135808, 136188, 136224, 136181, 135817, 136169, 136082, 136218, 135800, 136126 }
def('HasAction', function(s) return actionTex[((s - 1) % 12) + 1] ~= nil and s <= 72 end)
def('GetActionTexture', function(s) if s <= 72 then return actionTex[((s - 1) % 12) + 1] end end)
def('GetActionInfo', function(s) if s <= 72 then return 'spell', 686, nil end end)
def('IsUsableAction', function() return true, false end)
def('IsActionInRange', function() return true end)
def('IsCurrentAction', function() return false end)
def('IsAutoRepeatAction', function() return false end)
def('GetActionCount', function() return 0 end)
def('GetActionCharges', function() return 0, 0, 0, 0, 1 end)
def('GetActionCooldown', function() return 0, 0, 1, 1 end)
def('IsConsumableAction', function() return false end)
def('IsStackableAction', function() return false end)
def('IsAttackAction', function() return false end)
def('IsEquippedAction', function() return false end)
def('GetActionText', function() return nil end)
def('PlaceAction', noop)
def('PickupAction', noop)
def('GetPetActionInfo', function() return nil end)
def('HasPetUI', function() return false end)
def('GetFlyoutInfo', function() return '', '', 0, false end)
def('GetFlyoutSlotInfo', function() return nil end)
def('GetNumMacros', function() return 0, 0 end)
def('GetMacroBody', function() return '' end)
def('PickupMacro', noop)
def('ShowMacroFrame', noop)
def('GetProfessions', function() return nil end)
def('GetProfessionInfo', function() return nil end)

def('GetNumLootItems', function() return 0 end)
def('GetLootSlotInfo', function() return nil end)
def('GetLootSlotLink', function() return nil end)
def('GetLootSlotType', function() return 0 end)
def('GetLootSourceInfo', function() return nil end)
def('IsFishingLoot', function() return false end)
def('LootSlot', noop) def('CloseLoot', noop)
def('GetLootRollItemInfo', function() return nil end)
def('GetLootRollItemLink', function() return nil end)
def('GetLootRollTimeLeft', function() return 0 end)
def('RollOnLoot', noop) def('ConfirmLootRoll', noop)
def('CursorHasItem', function() return false end)
def('GetCursorInfo', function() return nil end)
def('ClearCursor', noop)
def('InRepairMode', function() return false end)
def('HideRepairCursor', noop)
def('HandleModifiedItemClick', function() return false end)
def('BuyMerchantItem', noop) def('BuybackItem', noop) def('CloseMerchant', noop)
def('BuyTrainerService', noop) def('IsTradeskillTrainer', function() return false end)
def('CloseMail', noop) def('SendMail', noop)
def('GetLatestThreeSenders', function() return nil end)
def('TakeTaxiNode', noop)
def('DoReadyCheck', noop)

def('GetNumActiveQuests', function() return 0 end)
def('GetNumAvailableQuests', function() return 0 end)
def('GetActiveTitle', function() return '' end)
def('GetAvailableTitle', function() return '' end)
def('GetAvailableQuestInfo', function() return false, 0, false, false, 0 end)
def('GetGreetingText', function() return '' end)
def('GetQuestID', function() return 0 end)
def('GetTitleText', function() return '' end)
def('GetQuestText', function() return '' end)
def('GetObjectiveText', function() return '' end)
def('GetProgressText', function() return '' end)
def('GetRewardText', function() return '' end)
def('GetRewardMoney', function() return 0 end)
def('GetRewardXP', function() return 0 end)
def('GetQuestMoneyToGet', function() return 0 end)
def('GetNumQuestChoices', function() return 0 end)
def('GetNumQuestItems', function() return 0 end)
def('GetNumQuestRewards', function() return 0 end)
def('IsQuestCompletable', function() return false end)
defNS('C_GossipInfo', 'SelectActiveQuest', noop)
defNS('C_GossipInfo', 'SelectAvailableQuest', noop)
defNS('C_GossipInfo', 'SelectOptionByIndex', noop)
defNS('C_SuperTrack', 'GetSuperTrackedQuestID', function() return 0 end)
defNS('C_SuperTrack', 'IsSuperTrackingUserWaypoint', function() return false end)
defNS('C_SuperTrack', 'SetSuperTrackedUserWaypoint', noop)
defNS('C_TradeSkillUI', 'CanTradeSkillShowCraftingUI', function() return false end)
defNS('C_TradeSkillUI', 'GetTradeSkillLineForRecipe', function() return nil end)
defNS('C_TradeSkillUI', 'OpenTradeSkill', noop)

local stateDrivers = {}
def('RegisterStateDriver', function(f, state, cond) stateDrivers[f] = cond if state == 'visibility' and f.Show then local r = SecureCmdOptionParse(cond) if r == 'hide' then f:Hide() else f:Show() end end end)
def('UnregisterStateDriver', function(f) stateDrivers[f] = nil end)
def('RegisterUnitWatch', function(f) local u = f.GetAttribute and f:GetAttribute('unit') if u and f.SetShown then f:SetShown(UnitExists(u)) end end)
def('UnregisterUnitWatch', noop)
def('SecureCmdOptionParse', function(s)
  if type(s) ~= 'string' then return nil end
  for part in s:gmatch('[^;]+') do
    local cond, val = part:match('^%s*%[(.-)%]%s*(.-)%s*$')
    if not cond then return (part:gsub('^%s+', ''):gsub('%s+$', '')) end
    local ok = true
    for c in cond:gmatch('[^,]+') do
      c = c:gsub('%s', '')
      if c == 'combat' or c == 'petbattle' or c == 'vehicleui' or c == 'overridebar' or c == 'possessbar' or c == 'group' or c == 'group:raid' or c == 'group:party' or c == 'dead' or c == 'mounted' or c == 'flying' or c:match('^@') and c ~= '@player' and c ~= '@target' then ok = false end
      if c == 'nocombat' or c == 'nogroup' then ok = true end
    end
    if ok then return val end
  end
  return nil
end)
def('SecureHandlerSetFrameRef', function(h, k, f) if h.SetFrameRef then h:SetFrameRef(k, f) end end)
def('SecureHandlerExecute', noop)
def('SecureHandlerWrapScript', noop)

def('GameTooltip_SetDefaultAnchor', function(t, p) t:SetOwner(p or UIParent, 'ANCHOR_NONE') t:SetPoint('BOTTOMRIGHT', UIParent, 'BOTTOMRIGHT', -100, 100) end)
def('GameTooltip_SetTitle', function(t, text, c) local col = c or NORMAL_FONT_COLOR or { r = 1, g = 0.82, b = 0 } t:SetText(text, col.r, col.g, col.b, 1, true) end)
def('GameTooltip_AddNormalLine', function(t, text, wrap) t:AddLine(text, 1, 0.82, 0, wrap ~= false) end)
def('GameTooltip_AddHighlightLine', function(t, text, wrap) t:AddLine(text, 1, 1, 1, wrap ~= false) end)
def('GameTooltip_AddInstructionLine', function(t, text, wrap) t:AddLine(text, 0.1, 1, 0.1, wrap ~= false) end)
def('GameTooltip_AddErrorLine', function(t, text, wrap) t:AddLine(text, 1, 0.13, 0.13, wrap ~= false) end)
def('GameTooltip_AddDisabledLine', function(t, text, wrap) t:AddLine(text, 0.5, 0.5, 0.5, wrap ~= false) end)
def('GameTooltip_AddColoredLine', function(t, text, c, wrap) c = c or { r = 1, g = 1, b = 1 } t:AddLine(text, c.r, c.g, c.b, wrap ~= false) end)
def('GameTooltip_AddBlankLineToTooltip', function(t) t:AddLine(' ') end)
def('StaticPopup_Visible', function() return nil end)

for _, n in ipairs({ 'ToggleAllBags', 'ToggleCalendar', 'ToggleCharacter', 'ToggleFriendsFrame', 'ToggleGuildFrame', 'ToggleHelpFrame', 'ToggleSpellBook', 'ToggleTimeManager', 'ToggleCollectionsJournal', 'ToggleEncounterJournal', 'ToggleLFDParentFrame', 'TogglePVPUI', 'ToggleAchievementFrame', 'ToggleWorldMap', 'ToggleGameMenu', 'ToggleQuestLog', 'TogglePlayerSpellsFrame', 'ToggleProfessionsBook', 'OpenAllBags', 'CloseAllBags', 'DressUpItemTransmogInfoList' }) do def(n, noop) end
def('issecretvalue', function() return false end)
def('issecrettable', function() return false end)
def('canaccesstable', function() return true end)
def('canaccessvalue', function() return true end)
def('canaccesssecrets', function() return true end)
def('canaccessallvalues', function() return true end)
def('hasanysecretvalues', function() return false end)
def('secretwrap', function(...) return ... end)
def('tContains', function(t, v) for _, x in pairs(t or {}) do if x == v then return true end end return false end)
def('tInvert', function(t) local r = {} for k, v in pairs(t or {}) do r[v] = k end return r end)
def('tDeleteItem', function(t, v) local n = 0 for i = #t, 1, -1 do if t[i] == v then table.remove(t, i) n = n + 1 end end return n end)
WD_method('SetFrameRef', function(self, k, f) rawset(self, '__ref_' .. tostring(k), f) end)
WD_method('GetFrameRef', function(self, k) return rawget(self, '__ref_' .. tostring(k)) end)
WD_method('Execute', function() end)
WD_method('WrapScript', function() end)
WD_method('UnwrapScript', function() end)

local AnimGroup, Anim = {}, {}
local function capital(k) return type(k) == 'string' and k:match('^%u') ~= nil end
local AGMT = { __index = function(t, k) return AnimGroup[k] or (capital(k) and noop or nil) end }
local AMT = { __index = function(t, k) return Anim[k] or (capital(k) and noop or nil) end }
local playing = {}
local function fireS(o, h, ...) local f = o._scripts and o._scripts[h] if f then local ok, e = pcall(f, o, ...) if not ok then geterrorhandler()(e) end end end
local function setS(o, h, f) o._scripts = o._scripts or {} o._scripts[h] = f end
local function hookS(o, h, f) local p = o._scripts and o._scripts[h] if p then setS(o, h, function(...) p(...) f(...) end) else setS(o, h, f) end end
for _, M in ipairs({ AnimGroup, Anim }) do
  M.SetScript = setS
  M.GetScript = function(o, h) return o._scripts and o._scripts[h] end
  M.HookScript = hookS
  M.HasScript = function() return true end
  M.GetName = function(o) return o._name end
  M.GetObjectType = function(o) return o._otype end
  M.IsObjectType = function(o, t) return t == o._otype or (o._otype ~= 'AnimationGroup' and t == 'Animation') end
end
function AnimGroup:CreateAnimation(atype, name, tpl)
  local spec
  if tpl ~= nil then
    local src = WD_animTpl(tostring(tpl), 'anim')
    if not src then error('CreateAnimation(): Couldn\'t find inherited node "' .. tostring(tpl) .. '"', 0) end
    spec = load(src)()
  end
  local a = setmetatable({ _otype = (atype == nil or atype == 'TextureCoordTranslation') and 'Animation' or atype, _name = name, _group = self, dur = 0, delay = 0, enddelay = 0, order = 1 }, AMT)
  if name then _G[name] = a end
  self._anims[#self._anims + 1] = a
  if spec and WD_applyAnim then WD_applyAnim(a, spec, nil) end
  return a
end
function AnimGroup:GetAnimations() return unpack(self._anims) end
function AnimGroup:GetParent() return self._parent end
function AnimGroup:SetLooping(l) self._loop = l end
function AnimGroup:GetLooping() return self._loop or 'NONE' end
function AnimGroup:SetToFinalAlpha(v) self._final = v end
function AnimGroup:IsSetToFinalAlpha() return self._final end
function AnimGroup:IsPlaying() return self._playing == true end
function AnimGroup:IsPaused() return self._paused == true end
function AnimGroup:IsDone() return self._done == true end
function AnimGroup:IsPendingFinish() return false end
function AnimGroup:GetDuration() local t, byOrder = 0, {} for _, a in ipairs(self._anims) do local o = a.order or 1 byOrder[o] = math.max(byOrder[o] or 0, a.delay + a.dur + a.enddelay) end for _, d in pairs(byOrder) do t = t + d end return t end
function AnimGroup:GetElapsed() return self._t or 0 end
function AnimGroup:GetProgress() local d = self:GetDuration() return d > 0 and math.min(1, (self._t or 0) / d) or 1 end
function AnimGroup:SetPlaying(p) if p then self:Play() else self:Stop() end end
local function targetOf(a)
  if a._target then return a._target end
  local p = a._group._parent
  if a._childKey and p then return p[a._childKey] end
  return p
end
local function apply(a, p)
  local t = targetOf(a)
  if not t then return end
  if a._otype == 'Alpha' and t.SetAlpha and a.fromA then t:SetAlpha(a.fromA + (a.toA - a.fromA) * p) end
end
local function step(g, dt)
  g._t = (g._t or 0) + dt
  local base, orders = 0, {}
  for _, a in ipairs(g._anims) do orders[#orders + 1] = a.order or 1 end
  table.sort(orders)
  local seen, start = {}, {}
  for _, o in ipairs(orders) do if not seen[o] then seen[o] = true start[o] = base local m = 0 for _, a in ipairs(g._anims) do if (a.order or 1) == o then m = math.max(m, a.delay + a.dur + a.enddelay) end end base = base + m end end
  for _, a in ipairs(g._anims) do
    local s = start[a.order or 1] + a.delay
    if g._t >= s then local p = a.dur > 0 and math.min(1, (g._t - s) / a.dur) or 1 apply(a, p) a._p = p if p >= 1 and not a._fin then a._fin = true fireS(a, 'OnFinished') end end
  end
  fireS(g, 'OnUpdate', dt)
  if g._t >= base then
    if g._loop == 'REPEAT' or g._loop == 'BOUNCE' then g._t = 0 for _, a in ipairs(g._anims) do a._fin = nil end fireS(g, 'OnLoop', 'FORWARD')
    else playing[g] = nil g._playing = false g._done = true fireS(g, 'OnFinished', false) end
  end
end
local driver = CreateFrame('Frame')
driver:SetScript('OnUpdate', function(_, dt) for g in pairs(playing) do if not g._paused then step(g, dt) end end end)
function AnimGroup:Play(reverse, offset)
  if self._paused then self._paused = false return end
  self._t = offset or 0 self._done = false self._playing = true
  for _, a in ipairs(self._anims) do a._fin = nil end
  playing[self] = true
  fireS(self, 'OnPlay')
  step(self, 0)
end
AnimGroup.Restart = function(self, ...) self:Stop() self:Play(...) end
function AnimGroup:Pause() if self._playing then self._paused = true fireS(self, 'OnPause') end end
function AnimGroup:Stop() if self._playing or playing[self] then playing[self] = nil self._playing = false self._paused = false fireS(self, 'OnStop', false) end end
function AnimGroup:Finish() if playing[self] then step(self, 1e6) end end
function Anim:GetParent() return self._group end
function Anim:GetRegionParent() return self._group._parent end
function Anim:SetDuration(d) self.dur = d or 0 end
function Anim:GetDuration() return self.dur end
function Anim:SetStartDelay(d) self.delay = d or 0 end
function Anim:GetStartDelay() return self.delay end
function Anim:SetEndDelay(d) self.enddelay = d or 0 end
function Anim:GetEndDelay() return self.enddelay end
function Anim:SetOrder(o) self.order = o or 1 end
function Anim:GetOrder() return self.order end
function Anim:SetFromAlpha(v) self.fromA = v self.toA = self.toA or v end
function Anim:SetToAlpha(v) self.toA = v self.fromA = self.fromA or 1 end
function Anim:GetFromAlpha() return self.fromA or 0 end
function Anim:GetToAlpha() return self.toA or 0 end
function Anim:SetTarget(t) if t == nil then error('Animation:SetTarget(): Usage: (target)', 0) end self._target = t end
function Anim:SetParent(g)
  if g == nil then error('Animation:SetParent(): Cannot set a \'nil\' parent', 0) end
  local old = self._group
  if old == g then return end
  local l = old._anims
  for i = 1, #l do if l[i] == self then l[i] = l[#l] l[#l] = nil break end end
  self._group = g
  g._anims[#g._anims + 1] = self
end
function Anim:GetTarget() return targetOf(self) end
function Anim:SetChildKey(k) self._childKey = k end
function Anim:SetTargetKey(k) self._childKey = k end
function Anim:SetTargetName(n) self._target = _G[n] end
function Anim:SetTargetParent() self._target = nil end
function Anim:GetProgress() return self._p or 0 end
function Anim:GetSmoothProgress() return self._p or 0 end
function Anim:GetElapsed() return (self._p or 0) * self.dur end
function Anim:IsPlaying() return self._group._playing and not self._fin end
function Anim:IsDone() return self._fin == true end
function Anim:IsStopped() return not self._group._playing end
function Anim:IsPaused() return self._group._paused end
function Anim:IsDelaying() return false end
function Anim:Play() self._group:Play() end
function Anim:Stop() self._group:Stop() end
function Anim:Pause() self._group:Pause() end
function Anim:Restart() self._group:Restart() end
function Anim:GetSmoothing() return self._smooth or 'NONE' end
function Anim:SetSmoothing(s) self._smooth = s end
function Anim:GetOffset() return self.ox or 0, self.oy or 0 end
function Anim:SetOffset(x, y) self.ox, self.oy = x, y end
function Anim:GetScale() return self.sx or 1, self.sy or 1 end
function Anim:SetScale(x, y) self.sx, self.sy = x, y end
function Anim:GetScaleFrom() return self.fsx or 1, self.fsy or 1 end
function Anim:SetScaleFrom(x, y) self.fsx, self.fsy = x, y end
function Anim:GetScaleTo() return self.tsx or 1, self.tsy or 1 end
function Anim:SetScaleTo(x, y) self.tsx, self.tsy = x, y end
function Anim:GetDegrees() return self.deg or 0 end
function Anim:SetDegrees(d) self.deg = d end
function Anim:GetRadians() return math.rad(self.deg or 0) end
function Anim:SetRadians(r) self.deg = math.deg(r or 0) end
function Anim:GetOrigin() return self.op or 'CENTER', self.ox2 or 0, self.oy2 or 0 end
function Anim:SetOrigin(p, x, y) self.op, self.ox2, self.oy2 = p, x, y end
WD_method('CreateAnimationGroup', function(self, name, tpl)
  local spec
  if tpl ~= nil then
    local src = WD_animTpl(tostring(tpl), 'group')
    if not src then error('CreateAnimationGroup(): Couldn\'t find inherited node "' .. tostring(tpl) .. '"', 0) end
    spec = load(src)()
  end
  local g = setmetatable({ _otype = 'AnimationGroup', _name = name, _parent = self, _anims = {} }, AGMT)
  if name then _G[name] = g end
  local list = rawget(self, '__animgroups') or {}
  list[#list + 1] = g
  rawset(self, '__animgroups', list)
  if spec and WD_applyAnimGroup then WD_applyAnimGroup(g, spec, nil) end
  return g
end)
WD_method('GetAnimationGroups', function(self) return unpack(rawget(self, '__animgroups') or {}) end)
WD_method('StopAnimating', function(self) for _, g in ipairs(rawget(self, '__animgroups') or {}) do g:Stop() end end)
WD_method('IsAnimating', function(self) for _, g in ipairs(rawget(self, '__animgroups') or {}) do if g:IsPlaying() then return true end end return false end)

do
  local raw = WD_rawcvar or GetCVar
  local defaults = { nameplateMaxDistance = '41', nameplateGlobalScale = '1', nameplateSelectedScale = '1.2', nameplateMinScale = '0.8', nameplateMaxScale = '1', nameplateLargerScale = '1.2', nameplateOverlapV = '1.1', nameplateOverlapH = '0.8', NamePlateHorizontalScale = '1', NamePlateVerticalScale = '1', uiScale = '0.711', useUiScale = '0', nameplateShowEnemies = '1', nameplateShowFriends = '0' }
  GetCVar = function(n) local v = raw(n) if v == nil then v = defaults[n] or '0' end return v end
  C_CVar.GetCVar = GetCVar
  local getDef = C_CVar.GetCVarDefault
  C_CVar.GetCVarDefault = function(n) local v = getDef and getDef(n) if v == nil then v = defaults[n] or '0' end return v end
  GetCVarDefault = C_CVar.GetCVarDefault
end

-- the game's private aura namespace isn't in the public API list, but the game's own aura code calls it
WD_KEEPNS = { C_UnitAurasPrivate = true }
C_UnitAurasPrivate = C_UnitAurasPrivate or {}
for _, n in ipairs({ 'AddPrivateAuraUpdateCallback', 'RemovePrivateAuraUpdateCallback', 'AnchorPrivateAura', 'SetPrivateAuraAnchorAddedCallback', 'SetPrivateAuraAnchorRemovedCallback', 'SetPrivateRaidBossMessageCallback', 'SetPrivateWarningTextFrame', 'GetPrivateAuraCasterGUID', 'GetAuraDataByAuraInstanceIDPrivate', 'IsPrivateAuraFilteredOutByInstanceID' }) do C_UnitAurasPrivate[n] = C_UnitAurasPrivate[n] or function() end end
for _, n in ipairs({ 'GetAllPrivateAuraInstanceIDs', 'GetAllPrivateAuras', 'GetPrivateAuraAnchors' }) do C_UnitAurasPrivate[n] = C_UnitAurasPrivate[n] or function() return {} end end

-- item class and subclass names, from the game's ItemClass and ItemSubClass tables
do
  local CLS = {[0]="Consumable",[1]="Container",[2]="Weapon",[3]="Gem",[4]="Armor",[5]="Reagent",[6]="Projectile",[7]="Tradeskill",[8]="Item Enhancement",[9]="Recipe",[10]="Money(OBSOLETE)",[11]="Quiver",[12]="Quest",[13]="Key",[14]="Permanent(OBSOLETE)",[15]="Miscellaneous",[16]="Glyph",[17]="Battle Pets",[18]="WoW Token",[19]="Profession",[20]="Housing"}
  local SUB = {[1000]="Bag",[2000]="One-Handed Axes",[2001]="Two-Handed Axes",[2002]="Bows",[2003]="Guns",[2004]="One-Handed Maces",[2005]="Two-Handed Maces",[2006]="Polearms",[2007]="One-Handed Swords",[2008]="Two-Handed Swords",[2009]="Warglaives",[2010]="Staves",[2011]="Bear Claws",[2012]="CatClaws",[2013]="Fist Weapons",[2014]="Miscellaneous",[2015]="Daggers",[4000]="Miscellaneous",[4001]="Cloth",[4002]="Leather",[4003]="Mail",[4004]="Plate",[4005]="Cosmetic",[4006]="Shields",[6000]="Wand(OBSOLETE)",[6001]="Bolt(OBSOLETE)",[6002]="Arrow",[6003]="Bullet",[11000]="Quiver(OBSOLETE)",[11001]="Bolt(OBSOLETE)",[11002]="Quiver",[11003]="Ammo Pouch",[2016]="Thrown",[6004]="Thrown(OBSOLETE)",[3000]="Intellect",[7000]="Trade Goods (OBSOLETE)",[7001]="Parts",[7002]="Explosives (OBSOLETE)",[9000]="Book",[9001]="Leatherworking",[9002]="Tailoring",[0]="Explosives and Devices",[1]="Potions",[2]="Elixirs",[2017]="Spears",[10000]="Money(OBSOLETE)",[8000]="Head",[12000]="Quest",[5000]="Reagent",[14000]="Permanent",[15000]="Junk",[13000]="Key",[13001]="Lockpick",[2018]="Crossbows",[2019]="Wands",[2020]="Fishing Poles",[7003]="Devices (OBSOLETE)",[9003]="Engineering",[9004]="Blacksmithing",[9005]="Cooking",[9006]="Alchemy",[9007]="First Aid",[9008]="Enchanting",[9009]="Fishing",[9010]="Jewelcrafting",[1001]="Soul Bag",[1002]="Herb Bag",[1003]="Enchanting Bag",[1004]="Engineering Bag",[4007]="Librams",[4008]="Idols",[4009]="Totems",[7004]="Jewelcrafting",[1005]="Gem Bag",[1006]="Mining Bag",[3001]="Agility",[3002]="Strength",[3003]="Stamina",[3004]="Spirit",[3005]="Critical Strike",[3006]="Mastery",[3007]="Haste",[3008]="Versatility",[3]="Flasks & Phials",[4]="Scroll (OBSOLETE)",[5]="Food & Drink",[6]="Item Enhancement (OBSOLETE)",[7]="Bandages",[8]="Other",[7005]="Cloth",[7006]="Leather",[7007]="Metal & Stone",[7008]="Cooking",[7009]="Herb",[7010]="Elemental",[7011]="Other",[15001]="Reagent",[15002]="Companion Pets",[15003]="Holiday",[15004]="Other",[7012]="Enchanting",[1007]="Leatherworking Bag",[7013]="Materials (OBSOLETE)",[15005]="Mount",[16001]="Warrior",[16002]="Paladin",[16003]="Hunter",[16004]="Rogue",[16005]="Priest",[16007]="Shaman",[16008]="Mage",[16009]="Warlock",[16011]="Druid",[16006]="Death Knight",[7014]="Item Enchantment (OBSOLETE)",[7015]="Weapon Enchantment - Obsolete",[4010]="Sigils",[1008]="Inscription Bag",[9011]="Inscription",[3009]="Other",[3010]="Multiple Stats",[1009]="Tackle Box",[4011]="Relic",[16010]="Monk",[17000]="BattlePet",[1010]="Cooking Bag",[18000]="WoW Token",[5001]="Keystone",[16012]="Demon Hunter",[9]="Vantus Runes",[7016]="Inscription",[7017]="Explosives and Devices (OBSOLETE)",[3011]="Artifact Relic",[8001]="Neck",[8002]="Shoulder",[8003]="Cloak",[8004]="Chest",[8005]="Wrist",[8006]="Hands",[8007]="Waist",[8008]="Legs",[8009]="Feet",[8010]="Finger",[8011]="Weapon",[8012]="Two-Handed Weapon",[8013]="Shield/Off-hand",[8014]="Misc",[15006]="Mount Equipment",[7018]="Optional Reagents",[5002]="Context Token",[19000]="Blacksmithing",[19001]="Leatherworking",[19002]="Alchemy",[19003]="Herbalism",[19004]="Cooking",[19005]="Mining",[19006]="Tailoring",[19007]="Engineering",[19008]="Enchanting",[19009]="Fishing",[19010]="Skinning",[19011]="Jewelcrafting",[19012]="Inscription",[19013]="Archaeology",[7019]="Finishing Reagents",[1011]="Reagent Bag",[10]="Utility Curio",[11]="Combat Curio",[12]="Relic",[20000]="Decor",[20001]="Housing Dye",[20002]="Room",[20003]="Room Customization",[20004]="Exterior Customization",[20005]="Service Item",[13]="RESERVED 13",[14]="RESERVED 14",[15]="RESERVED 15"}
  C_Item = C_Item or {}
  local function cn(c) return CLS[tonumber(c) or -1] end
  local function sn(c, s) c, s = tonumber(c), tonumber(s) if c and s then return SUB[c * 1000 + s] end end
  C_Item.GetItemClassInfo = cn
  C_Item.GetItemSubClassInfo = function(c, s) local n = sn(c, s) if n then return n, tonumber(c) == 4 end end
  GetItemClassInfo = cn
  GetItemSubClassInfo = C_Item.GetItemSubClassInfo
  -- the slot name the game shows for an inventory type, e.g. Head or Two-Hand
  C_Item.GetItemInventorySlotInfo = function(it)
    it = tonumber(it)
    for name, v in pairs((Enum and Enum.InventoryType) or {}) do
      if v == it then local core = name:match('^Index(.+)Type$') return core and _G['INVTYPE_' .. core:upper()] or nil end
    end
  end
end

-- the game's own code copies these, so they have to be the real ones
GetGlobalEnvironment = function() return _G end
do
  local function mtOf(make) return function() local ok, o = pcall(make) local mt = ok and o and getmetatable(o) if type(mt) == 'table' and type(mt.__index) == 'table' then return mt end return { __index = {} } end end
  GetTextureMetatable = mtOf(function() return WD_TEXMT and setmetatable({}, WD_TEXMT) or UIParent:CreateTexture() end)
  GetFontStringMetatable = mtOf(function() return UIParent:CreateFontString() end)
  GetFrameMetatable = mtOf(function() return CreateFrame('Frame') end)
  GetEditBoxMetatable = mtOf(function() return CreateFrame('EditBox') end)
end
GetFontInfo = function(font)
  if type(font) == 'string' then font = _G[font] end
  local path, size, flags = '', 12, ''
  if type(font) == 'table' and font.GetFont then path, size, flags = font:GetFont() end
  local r, g, b, a = 1, 1, 1, 1
  if type(font) == 'table' and font.GetTextColor then r, g, b, a = font:GetTextColor() end
  local sx, sy, sr, sg, sb, sa = 0, 0, 0, 0, 0, 0
  if type(font) == 'table' and font.GetShadowOffset then sx, sy = font:GetShadowOffset() end
  if type(font) == 'table' and font.GetShadowColor then sr, sg, sb, sa = font:GetShadowColor() end
  return { fontObject = font, height = size or 12, outline = flags or '', monochrome = (flags or ''):find('MONOCHROME') ~= nil,
    color = { r = r or 1, g = g or 1, b = b or 1, a = a or 1 },
    shadow = { x = sx or 0, y = sy or 0, color = { r = sr or 0, g = sg or 0, b = sb or 0, a = sa or 0 } } }
end

Enum.LuaCurveType = Enum.LuaCurveType or { Linear = 0, Step = 1, Cosine = 2, Cubic = 3 }

local function newCurve(isColor)
  local c = { kind = Enum.LuaCurveType.Linear, pts = {} }
  local function sort() table.sort(c.pts, function(a, b) return a.x < b.x end) end
  local function lerp(a, b, t) return a + (b - a) * t end
  local function mix(a, b, t)
    if not isColor then return lerp(a, b, t) end
    return CreateColor(lerp(a.r, b.r, t), lerp(a.g, b.g, t), lerp(a.b, b.b, t), lerp(a.a or 1, b.a or 1, t))
  end
  function c:SetType(t) c.kind = t end
  function c:GetType() return c.kind end
  function c:HasSecretValues() return false end
  function c:AddPoint(x, y) c.pts[#c.pts + 1] = { x = x, y = y } sort() end
  function c:ClearPoints() c.pts = {} end
  function c:SetToDefaults() c.pts = {} c.kind = Enum.LuaCurveType.Linear end
  function c:GetPointCount() return #c.pts end
  function c:GetPoint(i) local p = c.pts[i] if not p then return nil end if isColor then return { x = p.x, y = p.y } end return CreateVector2D(p.x, p.y) end
  function c:GetPoints() local t = {} for i = 1, #c.pts do t[i] = c:GetPoint(i) end return t end
  function c:SetPoints(t) c.pts = {} for _, p in ipairs(t) do c.pts[#c.pts + 1] = { x = p.x, y = p.y } end sort() end
  function c:RemovePoint(i) table.remove(c.pts, i) end
  function c:Copy() local n = newCurve(isColor) n:SetType(c.kind) for _, p in ipairs(c.pts) do n:AddPoint(p.x, p.y) end return n end
  function c:Evaluate(x)
    local p = c.pts
    if #p == 0 then return isColor and CreateColor(1, 1, 1, 1) or 0 end
    if x <= p[1].x then return p[1].y end
    if x >= p[#p].x then return p[#p].y end
    for i = 1, #p - 1 do
      local a, b = p[i], p[i + 1]
      if x >= a.x and x <= b.x then
        if c.kind == Enum.LuaCurveType.Step then return x >= b.x and b.y or a.y end
        local t = (b.x == a.x) and 0 or (x - a.x) / (b.x - a.x)
        if c.kind == Enum.LuaCurveType.Cosine or c.kind == Enum.LuaCurveType.Cubic then t = (1 - math.cos(t * math.pi)) / 2 end
        return mix(a.y, b.y, t)
      end
    end
    return p[#p].y
  end
  if isColor then function c:EvaluateUnpacked(x) local v = c:Evaluate(x) return v.r, v.g, v.b, v.a end end
  return c
end
C_CurveUtil = C_CurveUtil or {}
C_CurveUtil.CreateCurve = function() return newCurve(false) end
C_CurveUtil.CreateColorCurve = function() return newCurve(true) end
C_CurveUtil.EvaluateColorFromBoolean = function(b, t, f) if b then return t end return f end
C_CurveUtil.EvaluateColorValueFromBoolean = function(b, t, f) if b then return t end return f end

WD_method('AddAuraGroup', function(self, name, filter, opts)
  local g = rawget(self, '__auragroups') or {}
  rawset(self, '__auragroups', g)
  g[name] = { filter = filter, opts = opts or {} }
  return true
end)
WD_method('SetAuraGroupFilterString', function(self, name, f) local g = rawget(self, '__auragroups') if g and g[name] then g[name].filter = f end end)
WD_method('SetAuraGroupLayout', function(self, name, l) local g = rawget(self, '__auragroups') if g and g[name] then g[name].opts.layout = l end end)
WD_method('SetAuraGroupMaxFrameCount', function(self, name, n) local g = rawget(self, '__auragroups') if g and g[name] then g[name].opts.maxFrameCount = n end end)
WD_method('SetAuraGroupCandidateFilters', function(self, name, f) local g = rawget(self, '__auragroups') if g and g[name] then g[name].opts.candidateFilters = f end end)
WD_method('UpdateAllAuras', function() end)
WD_method('SetUnit', function(self, u) rawset(self, '__unit', u) end)
WD_method('GetUnit', function(self) return rawget(self, '__unit') end)

do
  local function frame(name, kind, parent, tmpl, hidden, w, h, pt)
    if rawget(_G, name) ~= nil then return rawget(_G, name) end
    local ok, f = pcall(CreateFrame, kind or 'Frame', name, parent or UIParent, tmpl)
    if not ok or not f then return end
    _G[name] = f
    if w then f:SetSize(w, h) end
    if pt then f:SetPoint(unpack(pt)) end
    if hidden then f:Hide() end
    return f
  end
  frame('MinimapCluster', 'Frame', UIParent, nil, false, 192, 192, { 'TOPRIGHT', UIParent, 'TOPRIGHT', 0, 0 })
  local mm = frame('Minimap', 'Frame', MinimapCluster, nil, false, 140, 140, { 'CENTER', MinimapCluster, 'CENTER', 0, -10 })
  if mm then
    local zoom = 0
    mm.GetZoom = function() return zoom end
    mm.SetZoom = function(_, z) zoom = z end
    mm.GetZoomLevels = function() return 6 end
    mm.GetPingPosition = function() return 0, 0 end
    mm.PingLocation = function() end
    mm.SetMaskTexture = function() end
    mm.SetBlipTexture = function() end
    mm.SetArchBlobRingScalar = function() end
    mm.SetQuestBlobRingScalar = function() end
    mm.SetTaskBlobRingScalar = function() end
    mm.UpdateBlips = function() end
    MinimapCluster.Minimap = mm
    MinimapBackdrop = MinimapBackdrop or frame('MinimapBackdrop', 'Frame', mm)
    GameTimeFrame = GameTimeFrame or frame('GameTimeFrame', 'Button', MinimapCluster)
  end
  local wm = frame('WorldMapFrame', 'Frame', UIParent, nil, true, 1000, 700, { 'CENTER' })
  if wm then
    local sc = CreateFrame('ScrollFrame', nil, wm) sc:SetAllPoints() wm.ScrollContainer = sc
    local child = CreateFrame('Frame', nil, sc) child:SetSize(1000, 700) sc.Child = child
    sc.GetCanvas = function() return child end
    sc.GetNormalizedCursorPosition = function() return 0.5, 0.5 end
    sc.GetCanvasScale = function() return 1 end
    sc.IsZoomedIn = function() return false end
    wm.BorderFrame = CreateFrame('Frame', nil, wm)
    wm.dataProviders, wm.pinPools, wm.overlayFrames = {}, {}, {}
    wm.mapID = 0
    wm.GetMapID = function(self) return self.mapID or (C_Map and C_Map.GetBestMapForUnit and C_Map.GetBestMapForUnit('player')) or 0 end
    wm.SetMapID = function(self, id) self.mapID = id end
    wm.GetCanvas = function() return child end
    wm.GetCanvasContainer = function() return sc end
    wm.AddDataProvider = function(self, p) self.dataProviders[p] = true if p.SetMap then pcall(p.SetMap, p, self) end p.owningMap = self if p.OnAdded then pcall(p.OnAdded, p, self) end end
    wm.OnMapChanged = function(self) for p in pairs(self.dataProviders) do if p.OnMapChanged then pcall(p.OnMapChanged, p) end end end
    wm.RemoveDataProvider = function(self, p) self.dataProviders[p] = nil end
    wm.AddOverlayFrame = function(self, ...) end
    wm.AcquirePin = function(self, tmpl, ...) local p = CreateFrame('Button', nil, child, tmpl) return p end
    wm.RemoveAllPinsByTemplate = function() end
    wm.EnumeratePinsByTemplate = function() return function() end end
    wm.RefreshAllDataProviders = function() end
    wm.IsMaximized = function() return false end
    wm.GetPinFrameLevelsManager = function() return { AddFrameLevel = function() end, GetValidFrameLevel = function() return 1 end } end
    wm.RegisterCallback = function() end
    wm.UnregisterCallback = function() end
    wm.TriggerEvent = function() end
  end
  for _, n in ipairs({ 'GameMenuFrame', 'PlayerFrame', 'TargetFrame', 'FocusFrame', 'PartyFrame', 'QuestFrame', 'QuestLogFrame', 'GossipFrame', 'MerchantFrame', 'CharacterFrame', 'SpellBookFrame', 'PlayerSpellsFrame', 'TaxiFrame', 'FlightMapFrame', 'MailFrame', 'BankFrame', 'TradeFrame', 'LootFrame', 'ClassTrainerFrame', 'AuctionHouseFrame', 'ProfessionsFrame', 'FriendsFrame', 'PVEFrame', 'EncounterJournal', 'CollectionsJournal', 'SettingsPanel', 'ObjectiveTrackerFrame', 'QuestObjectiveTracker', 'MainMenuBar', 'MainActionBar', 'MicroMenu', 'BagsBar', 'ContainerFrameCombinedBags', 'StaticPopup1', 'LFGListFrame', 'ChatFrameMenuButton', 'QuickJoinToastButton', 'BuffFrame', 'DebuffFrame', 'UIWidgetTopCenterContainerFrame', 'StatusTrackingBarManager', 'CastingBarFrame', 'PlayerCastingBarFrame', 'ExpansionLandingPageMinimapButton', 'AddonCompartmentFrame', 'QueueStatusButton', 'GroupLootContainer', 'AlertFrame', 'EditModeManagerFrame', 'TooltipDataProcessor_Frame' }) do
    frame(n, 'Frame', UIParent, nil, n ~= 'MainMenuBar' and n ~= 'MainActionBar' and n ~= 'MicroMenu' and n ~= 'BagsBar' and n ~= 'ObjectiveTrackerFrame' and n ~= 'BuffFrame' and n ~= 'PlayerFrame' and n ~= 'TargetFrame')
  end
  for _, n in ipairs({ 'ItemRefTooltip', 'ShoppingTooltip1', 'ShoppingTooltip2', 'ItemRefShoppingTooltip1', 'ItemRefShoppingTooltip2', 'EmbeddedItemTooltip', 'WorldMapTooltip', 'GameTooltipTooltip' }) do
    local t = frame(n, 'GameTooltip', UIParent, 'GameTooltipTemplate', true)
  end
  local function noop() end
  for _, n in ipairs({ 'QuestRewardCompleteButton_OnClick', 'QuestInfo_GetRewardButton', 'QuestInfo_Display', 'QuestFrame_OnShow', 'QuestFrameProgressItems_Update', 'SetItemRef', 'ChatEdit_InsertLink', 'ChatEdit_GetActiveWindow', 'ChatFrame_OpenChat', 'GameTooltip_Hide', 'GameTooltip_SetDefaultAnchor', 'GameTooltip_AddQuestRewardsToTooltip', 'RaiseFrameLevel', 'LowerFrameLevel', 'TaxiRequestEarlyLanding', 'GroupLootFrame_SetupItemDisplay', 'GroupLootFrame_OnShow', 'StaticPopup_Show', 'StaticPopup_Hide', 'StaticPopup_Visible', 'ToggleWorldMap', 'ToggleGameMenu', 'ToggleCharacter', 'ToggleFriendsFrame', 'ToggleQuestLog', 'ShowUIPanel', 'HideUIPanel', 'ToggleFrame', 'CloseAllWindows', 'UIParent_ManageFramePositions', 'UpdateUIPanelPositions', 'ContainerFrame_UpdateAll', 'OpenAllBags', 'CloseAllBags', 'ToggleAllBags', 'ToggleBackpack', 'MerchantFrame_Update', 'GossipFrameUpdate', 'QuestLog_Update', 'WorldMapFrame_Update', 'Minimap_OnClick', 'Minimap_ZoomIn', 'Minimap_ZoomOut', 'ChatFrame_AddMessageEventFilter', 'ChatFrame_RemoveMessageEventFilter', 'ChatFrame_OnHyperlinkShow', 'HandleModifiedItemClick', 'DressUpItemLink', 'DressUpLink', 'PlaySoundFile_Old', 'ActionButton_ShowOverlayGlow', 'ActionButton_HideOverlayGlow', 'PaperDollItemSlotButton_Update', 'SetItemButtonTexture', 'SetItemButtonCount', 'SetItemButtonQuality', 'SetItemButtonDesaturated', 'UnitPopup_ShowMenu', 'EasyMenu', 'BNConnected' }) do
    if rawget(_G, n) == nil then _G[n] = (n == 'BNConnected' or n == 'StaticPopup_Visible') and function() return false end or noop end
  end
  ChatFrameUtil = ChatFrameUtil or setmetatable({ GetActiveWindow = function() return nil end, InsertLink = function() return false end, OpenChat = noop, AddMessageEventFilter = noop, RemoveMessageEventFilter = noop }, { __index = function() return noop end })
  if not ItemLocation then
    ItemLocationMixin = ItemLocationMixin or {}
    function ItemLocationMixin:SetBagAndSlot(b, s) self.bagID, self.slotIndex, self.equipmentSlotIndex = b, s, nil end
    function ItemLocationMixin:SetEquipmentSlot(s) self.equipmentSlotIndex, self.bagID, self.slotIndex = s, nil, nil end
    function ItemLocationMixin:GetBagAndSlot() return self.bagID, self.slotIndex end
    function ItemLocationMixin:GetEquipmentSlot() return self.equipmentSlotIndex end
    function ItemLocationMixin:IsBagAndSlot() return self.bagID ~= nil end
    function ItemLocationMixin:IsEquipmentSlot() return self.equipmentSlotIndex ~= nil end
    function ItemLocationMixin:IsValid() return self.bagID ~= nil or self.equipmentSlotIndex ~= nil end
    function ItemLocationMixin:Clear() self.bagID, self.slotIndex, self.equipmentSlotIndex = nil, nil, nil end
    ItemLocation = {
      CreateEmpty = function() return CreateFromMixins(ItemLocationMixin) end,
      CreateFromBagAndSlot = function(b, s) local l = CreateFromMixins(ItemLocationMixin) l:SetBagAndSlot(b, s) return l end,
      CreateFromEquipmentSlot = function(s) local l = CreateFromMixins(ItemLocationMixin) l:SetEquipmentSlot(s) return l end,
    }
  end
  TOOLTIP_DEFAULT_COLOR = TOOLTIP_DEFAULT_COLOR or (CreateColor and CreateColor(1, 1, 1))
  TOOLTIP_DEFAULT_BACKGROUND_COLOR = TOOLTIP_DEFAULT_BACKGROUND_COLOR or (CreateColor and CreateColor(0.09, 0.09, 0.19))
  if not LOCALIZED_CLASS_NAMES_MALE then
    local m = { WARRIOR = 'Warrior', PALADIN = 'Paladin', HUNTER = 'Hunter', ROGUE = 'Rogue', PRIEST = 'Priest', DEATHKNIGHT = 'Death Knight', SHAMAN = 'Shaman', MAGE = 'Mage', WARLOCK = 'Warlock', MONK = 'Monk', DRUID = 'Druid', DEMONHUNTER = 'Demon Hunter', EVOKER = 'Evoker' }
    LOCALIZED_CLASS_NAMES_MALE = m
    LOCALIZED_CLASS_NAMES_FEMALE = LOCALIZED_CLASS_NAMES_FEMALE or m
  end
  InputUtil = InputUtil or {}
  InputUtil.IsGamepadUIEnabled = InputUtil.IsGamepadUIEnabled or function() return false end
  defNS('C_GamePad', 'IsEnabled', function() return false end)
  defNS('C_GamePad', 'GetActiveDeviceID', function() return nil end)
  def('IsGamepadUIEnabled', function() return false end)
  def('CanAutoSetGamePadCursorControl', function() return false end)
  Enum.GameRule = Enum.GameRule or setmetatable({}, { __index = function(t, k) return 0 end })
  do
    local gsub = string.gsub
    local function fix(r)
      local out, i, n = {}, 1, #r
      while i <= n do
        local c = r:sub(i, i)
        if c == '%' then
          local d = r:sub(i + 1, i + 1)
          if d == '' then out[#out + 1] = '%%' i = i + 1
          elseif d == '%' or d:match('%d') then out[#out + 1] = c .. d i = i + 2
          else out[#out + 1] = d i = i + 2 end
        else out[#out + 1] = c i = i + 1 end
      end
      return table.concat(out)
    end
    string.gsub = function(s, p, r, n)
      local ok, a, b = pcall(gsub, s, p, r, n)
      if ok then return a, b end
      if type(r) == 'string' and tostring(a):find("invalid use of '%%' in replacement string") then return gsub(s, p, fix(r), n) end
      error(a, 2)
    end
  end
end

do
  local function nm(self, n)
    if not n then return nil end
    if n:find('$parent', 1, true) then
      local p = self
      local pn = p and p.GetName and p:GetName() or ''
      n = n:gsub('%$parent', pn or '')
    end
    return n
  end
  local function num(v) return tonumber(v) end
  local function bindScripts(obj, list, owner)
    for _, s in ipairs(list or {}) do
      local f
      if s.code then
        local chunk = load(s.code, '@' .. (s.file or 'xml'))
        if chunk then local ok, r = pcall(chunk) if ok then f = r end end
      elseif s.func then f = _G[s.func]
      elseif s.meth then local m = s.meth f = function(self, ...) local fn = self[m] if fn then return fn(self, ...) end end end
      if f and obj.SetScript then obj:SetScript(s.h, f) end
    end
  end
  local function applyAnim(an, as, self)
    local t = as.attrs
    if t.inherits then for tn in t.inherits:gmatch('[^,%s]+') do local src = WD_animTpl(tn, 'anim') if src then local ok, sp = pcall(load(src)) if ok and sp then applyAnim(an, sp, self) end end end end
    if t.parentKey and an._group then an._group[t.parentKey] = an end
    if t.duration then an:SetDuration(num(t.duration)) end
    if t.order then an:SetOrder(num(t.order)) end
    if t.startDelay then an:SetStartDelay(num(t.startDelay)) end
    if t.endDelay then an:SetEndDelay(num(t.endDelay)) end
    if t.smoothing then an:SetSmoothing(t.smoothing) end
    if t.fromAlpha then an:SetFromAlpha(num(t.fromAlpha)) end
    if t.toAlpha then an:SetToAlpha(num(t.toAlpha)) end
    if t.change and as.tag == 'Alpha' then an:SetFromAlpha(1) an:SetToAlpha(1 + num(t.change)) end
    if t.degrees then an:SetDegrees(num(t.degrees)) end
    if t.radians then an:SetRadians(num(t.radians)) end
    if t.offsetX or t.offsetY then an:SetOffset(num(t.offsetX) or 0, num(t.offsetY) or 0) end
    if t.scaleX or t.scaleY then an:SetScale(num(t.scaleX) or 1, num(t.scaleY) or 1) end
    if t.fromScaleX or t.fromScaleY then an:SetScaleFrom(num(t.fromScaleX) or 1, num(t.fromScaleY) or 1) end
    if t.toScaleX or t.toScaleY then an:SetScaleTo(num(t.toScaleX) or 1, num(t.toScaleY) or 1) end
    if t.childKey then an:SetChildKey(t.childKey) end
    if t.targetKey then an:SetTargetKey(t.targetKey) end
    if t.target and self then an:SetTargetName(nm(self, t.target)) end
    for _, sub in ipairs(as.sub or {}) do
      if sub.tag == 'Origin' then an:SetOrigin(sub.attrs.point or 'CENTER', sub.x or 0, sub.y or 0) end
    end
    bindScripts(an, as.scripts, self)
  end
  local function applyGroup(g, gs, self)
    local a = gs.attrs
    if a.inherits then for tn in a.inherits:gmatch('[^,%s]+') do local src = WD_animTpl(tn, 'group') if src then local ok, sp = pcall(load(src)) if ok and sp then applyGroup(g, sp, self) end end end end
    if a.looping and g.SetLooping then g:SetLooping(a.looping) end
    if a.setToFinalAlpha and g.SetToFinalAlpha then g:SetToFinalAlpha(a.setToFinalAlpha == 'true') end
    for _, as in ipairs(gs.anims or {}) do
      local an = g:CreateAnimation(as.tag, self and nm(self, as.attrs.name) or as.attrs.name)
      if an then applyAnim(an, as, self) end
    end
    bindScripts(g, gs.scripts, self)
  end
  WD_applyAnimGroup, WD_applyAnim = applyGroup, applyAnim
  QuestUtil = QuestUtil or {}
  function WD_xmlanims(id, src)
    local self = WD_objget(id)
    if not self then return end
    local chunk, err = load(src, '=xmlanims')
    if not chunk then error(err) end
    local spec = chunk()
    for _, gs in ipairs(spec) do
      local a = gs.attrs
      local g = self:CreateAnimationGroup(nm(self, a.name))
      if a.parentKey then self[a.parentKey] = g end
      applyGroup(g, gs, self)
    end
  end
end

do
  local mt = getmetatable(_G)
  local prev = mt and mt.__index
  local okType = { Frame = 1, Button = 1, CheckButton = 1, EditBox = 1, ScrollFrame = 1, Slider = 1, StatusBar = 1, GameTooltip = 1, Model = 1, PlayerModel = 1, DressUpModel = 1, CinematicModel = 1, ModelScene = 1, MessageFrame = 1, ScrollingMessageFrame = 1, SimpleHTML = 1, Cooldown = 1, ColorSelect = 1, MovieFrame = 1, DropdownButton = 1, EventFrame = 1, EventButton = 1, ItemButton = 1 }
  local function make(ty, name, parent)
    if name and parent and parent.GetName then local pn = parent:GetName() or '' name = name:gsub('%$[Pp]arent', pn) end
    if name and name:find('%$') then name = nil end
    if name then WD_BLIZZFRAMES[name] = nil local e = rawget(_G, name) if e then return e end end
    local ok, f
    if ty == 'FontString' then ok, f = pcall(parent.CreateFontString, parent, name)
    elseif ty == 'Texture' or ty == 'MaskTexture' then ok, f = pcall(ty == 'MaskTexture' and parent.CreateMaskTexture or parent.CreateTexture, parent, name)
    elseif ty == 'Line' then ok, f = pcall(parent.CreateLine, parent, name)
    elseif ty == 'AnimationGroup' then ok, f = pcall(parent.CreateAnimationGroup, parent, name)
    else
      local bt = (WD_INTRINSIC and WD_INTRINSIC[ty] and WD_INTRINSIC[ty][1]) or (okType[ty] and ty) or 'Frame'
      if WD_INTRINSIC and WD_INTRINSIC[ty] then ok, f = pcall(CreateFrame, ty, name, parent) else ok, f = pcall(CreateFrame, bt, name, parent) end
      if not ok then ok, f = pcall(CreateFrame, 'Frame', name, parent) end
    end
    return ok and f or nil
  end
  local function runOL(f, ol)
    if type(ol) ~= 'string' then return end
    if ol:find('\1', 1, true) then for one in string.gmatch(ol, '[^\1]+') do runOL(f, one) end return end
    local kind, body = ol:sub(1, 1), ol:sub(3)
    local fn
    if kind == 'f' then fn = rawget(_G, body) or _G[body]
    elseif kind == 'm' then fn = f[body]
    elseif kind == 'c' then local ok, chunk = pcall(loadstring or load, 'local self = ...; ' .. body) if ok then fn = chunk end end
    if type(fn) == 'function' then pcall(fn, f) end
  end
  local function mixall(f, list)
    local merged, any = {}, false
    for z in string.gmatch(list, '[^,%s]+') do local t = rawget(_G, z) if t == nil and WD_lazy and WD_lazy(z) then t = rawget(_G, z) end if type(t) == 'table' then for k, v in pairs(t) do merged[k] = v end any = true end end
    for k, v in pairs(merged) do if rawget(f, k) == nil then f[k] = v end end
    return any
  end
  local SPECIALTEX = { NormalTexture = 'SetNormalTexture', PushedTexture = 'SetPushedTexture', DisabledTexture = 'SetDisabledTexture', HighlightTexture = 'SetHighlightTexture', CheckedTexture = 'SetCheckedTexture', DisabledCheckedTexture = 'SetDisabledCheckedTexture', ThumbTexture = 'SetThumbTexture', BarTexture = 'SetStatusBarTexture' }
  local function build(f, kids)
    for _, c in ipairs(kids or {}) do
      if c[3] == 'KV' then if c[1] and rawget(f, c[1]) == nil then local v = c[5] if type(v) == 'table' and v.__g then local ok, r = pcall(loadstring or load, 'return ' .. v.__g) v = ok and r and select(2, pcall(r)) or nil end f[c[1]] = v end else
      -- '@Slot' marks a button texture with no parentKey (e.g. <HighlightTexture file=...>), which only goes into its slot
      local slot = c[1] and c[1]:sub(1, 1) == '@' and c[1]:sub(2)
      local key = not slot and c[1]
      local getter = slot and f['Get' .. slot]
      local child = (key and rawget(f, key)) or (getter and select(2, pcall(getter, f))) or make(c[3], c[2], f)
      if child then
        if key then f[key] = child end
        local sp = SPECIALTEX[slot or c[1] or ''] if sp and type(f[sp]) == 'function' then pcall(f[sp], f, child) end
        if c[5] then local a = rawget(f, c[5]) if type(a) ~= 'table' then a = {} f[c[5]] = a end a[#a + 1] = child end
        if c[6] then mixall(child, c[6]) end
        build(child, c[4])
        if c[7] then runOL(child, c[7]) elseif c[6] and type(child.OnLoad) == 'function' then pcall(child.OnLoad, child) end
      end
      end
    end
  end
  local function geo(f, g)
    if type(g) ~= 'table' then return end
    if g[1] and f.SetSize then pcall(f.SetSize, f, g[1][1], g[1][2]) end
    if f.GetNumPoints and f:GetNumPoints() == 0 and f.SetPoint then
      local par = f.GetParent and f:GetParent() or UIParent
      for _, a in ipairs(g[2] or {}) do
        local rel = a[2]
        if rel == '' then rel = par
        elseif rel:find('%$[Pp]arent') then local pn = par and par.GetName and par:GetName() or '' rel = _G[(rel:gsub('%$[Pp]arent', pn))] or par
        else rel = rawget(_G, rel) or _G[rel] or rawget(par or {}, rel) or par end
        pcall(f.SetPoint, f, a[1], rel, a[3], a[4], a[5])
      end
    end
  end
  local function mixin(f, name, ol, mx)
    local m = mx or (WD_BLIZZMIXIN and WD_BLIZZMIXIN[name])
    if not m then if ol then runOL(f, ol) end return end
    local any = mixall(f, m)
    if ol then runOL(f, ol) elseif any and type(f.OnLoad) == 'function' then pcall(f.OnLoad, f) end
  end
  local lazyBusy, lazyMake, selfAlias = {}
  local postMake = {}
  mt.__index = function(t, k)
    local v = prev and prev(t, k)
    if v ~= nil then return v end
    local bf = rawget(_G, 'WD_BLIZZFRAMES')
    local spec = bf and type(k) == 'string' and bf[k]
    local lodT = rawget(_G, 'WD_LOD_LOADED')
    if spec and spec[7] and not (lodT and lodT[spec[7]:lower()]) then spec = nil end
    if spec and not lazyBusy[k] then
      lazyBusy[k] = true
      local ok, r = pcall(lazyMake, t, k, spec)
      lazyBusy[k] = nil
      if ok then return r end
      -- the frame exists even when its OnLoad failed, the same as in the game
      return rawget(t, k)
    end
    -- globals a Blizzard frame assigns to itself in its OnLoad (GENERAL_CHAT_DOCK = self)
    local owner = type(k) == 'string' and selfAlias and selfAlias[k]
    if owner and not lazyBusy[k] then
      lazyBusy[k] = true
      pcall(function() return t[owner] end)
      lazyBusy[k] = nil
      return rawget(t, k)
    end
  end
  for name, spec in pairs(WD_BLIZZFRAMES or {}) do
    if type(spec[6]) == 'string' then
      for g in spec[6]:gmatch('([%a_][%w_]*)%s*=%s*self%f[^%w_.:]') do
        if g ~= 'self' then selfAlias = selfAlias or {} selfAlias[g] = selfAlias[g] or name end
      end
    end
  end
  -- ChatFrame1 is the engine's own chat window, so it stands in as the dock's primary window like in the game
  postMake.GeneralDockManager = function(d)
    local cf = rawget(_G, 'ChatFrame1')
    if d.primary or not cf then return end
    if rawget(cf, 0) == nil then
      -- give the engine's chat window a real, hidden region at the game's default chat spot so docked windows can anchor to it
      local a = CreateFrame('Frame', nil, UIParent)
      a:SetSize(430, 120) a:SetPoint('BOTTOMLEFT', UIParent, 'BOTTOMLEFT', 32, 95) a:Hide()
      rawset(cf, 0, rawget(a, 0))
    end
    d.primary, d.selected = cf, cf
    d.DOCKED_CHAT_FRAMES = d.DOCKED_CHAT_FRAMES or {}
    table.insert(d.DOCKED_CHAT_FRAMES, 1, cf)
    cf.isDocked, cf.isStaticDocked = 1, true
  end
  local function btext(f, k)
    local b = WD_BLIZZBTEXT and WD_BLIZZBTEXT[k]
    if not b or not f.CreateFontString or (b[1] and rawget(f, b[1])) then return end
    local fs = f.GetFontString and f:GetFontString()
    if not fs then fs = f:CreateFontString(b[2] and (b[2]:gsub('%$parent', k)) or nil, 'ARTWORK') if f.SetFontString then f:SetFontString(fs) end end
    if b[1] then f[b[1]] = fs end
  end
  function lazyMake(t, k, spec)
    do
      local par = spec[3] and spec[3] ~= k and _G[spec[3]] or UIParent
      local f = make(spec[1], k, par)
      if f then
        rawset(t, k, f)
        if par and spec[4] and rawget(par, spec[4]) == nil then par[spec[4]] = f end
        if par and spec[5] then par[spec[5]] = rawget(par, spec[5]) or {} table.insert(par[spec[5]], f) end
        if WD_BLIZZIDS and WD_BLIZZIDS[k] and f.SetID then f:SetID(WD_BLIZZIDS[k]) end
        btext(f, k)
        build(f, spec[2]) geo(f, spec[9]) if spec[10] then f:Hide() end mixin(f, k, spec[6], spec[8]) if postMake[k] then pcall(postMake[k], f) end return f
      end
    end
  end
  local nativeT = { ScrollingMessageFrame = 1, AuraContainer = 1, Minimap = 1 }
  local rawCF = CreateFrame
  CreateFrame = function(ftype, name, parent, template, id)
    local spec = type(ftype) == 'string' and not nativeT[ftype] and WD_INTRINSIC and WD_INTRINSIC[ftype]
    if not spec then return rawCF(ftype, name, parent, template, id) end
    local f = rawCF(spec[1], name, parent, template, id)
    build(f, spec[2])
    if spec[3] then mixall(f, spec[3]) end
    if type(f.OnLoad) == 'function' then pcall(f.OnLoad, f) end
    return f
  end
  for name, spec in pairs(WD_BLIZZFRAMES or {}) do
    local e = rawget(_G, name)
    if type(e) == 'table' and e.GetObjectType then WD_BLIZZFRAMES[name] = nil if spec[3] and spec[3] ~= name and e.GetParent and e:GetParent() == nil then local p = _G[spec[3]] if p then pcall(e.SetParent, e, p) end end if WD_BLIZZIDS and WD_BLIZZIDS[name] and e.SetID then e:SetID(WD_BLIZZIDS[name]) end btext(e, name) build(e, spec[2]) geo(e, spec[9]) mixin(e, name, spec[6], spec[8]) end
  end
  local att = {}
  for name, spec in pairs(WD_BLIZZFRAMES or {}) do if not spec[7] and spec[3] and (spec[4] or spec[5]) then att[#att + 1] = name end end
  table.sort(att, function(a, b)
    local pa, na = a:match('^(.-)(%d*)$') local pb, nb = b:match('^(.-)(%d*)$')
    if pa ~= pb then return a < b end
    return (tonumber(na) or 0) < (tonumber(nb) or 0)
  end)
  for _, name in ipairs(att) do pcall(function() return _G[name] end) end
end

if type(C_UIFileAsset) ~= 'table' then C_UIFileAsset = {} end
C_UIFileAsset.IsKnownFile = function(p) return (type(p) == 'string' and p ~= '') or (type(p) == 'number' and p > 0) end

if rawget(_G, 'LibStub') == nil then
  local LS = { libs = {}, minors = {}, minor = 2 }
  function LS:NewLibrary(major, minor)
    assert(type(major) == 'string', 'Bad argument #2 to `NewLibrary\' (string expected)')
    minor = assert(tonumber(string.match(minor, '%d+')), 'Minor version must either be a number or contain a number.')
    local old = self.minors[major]
    if old and old >= minor then return nil end
    self.minors[major], self.libs[major] = minor, self.libs[major] or {}
    return self.libs[major], old
  end
  function LS:GetLibrary(major, silent)
    if not self.libs[major] and not silent then error(('Cannot find a library instance of %q.'):format(tostring(major)), 2) end
    return self.libs[major], self.minors[major]
  end
  function LS:IterateLibraries() return pairs(self.libs) end
  setmetatable(LS, { __call = LS.GetLibrary })
  LibStub = LS
  _G.LIBSTUB_MAJOR = nil
end

do
  local ex = {'CLASSIC','BURNING_CRUSADE','WRATH_OF_THE_LICH_KING','CATACLYSM','MISTS_OF_PANDARIA','WARLORDS_OF_DRAENOR','LEGION','BATTLE_FOR_AZEROTH','SHADOWLANDS','DRAGONFLIGHT','WAR_WITHIN','MIDNIGHT'}
  for i, n in ipairs(ex) do if _G['LE_EXPANSION_' .. n] == nil then _G['LE_EXPANSION_' .. n] = i - 1 end end
  if LE_EXPANSION_LEVEL_CURRENT == nil then
    local ok, v = pcall(GetExpansionLevel)
    LE_EXPANSION_LEVEL_CURRENT = (ok and type(v) == 'number') and v or #ex - 1
  end
  if GetAutoCompleteRealms == nil then function GetAutoCompleteRealms() return {} end end
  if issecretvalue == nil then function issecretvalue() return false end end
  if issecrettable == nil then function issecrettable() return false end end
  if canaccessvalue == nil then function canaccessvalue() return true end end
  if canaccesstable == nil then function canaccesstable() return true end end
  if canaccesssecrets == nil then function canaccesssecrets() return true end end
end
do
  local lower, type = string.lower, type
  local function wrapUnit(fn)
    return function(u, ...)
      if type(u) == 'string' then u = lower(u) end
      return fn(u, ...)
    end
  end
  local names = {}
  for k, v in pairs(_G) do
    if type(k) == 'string' and type(v) == 'function' and (k:find('^Unit') or k == 'GetUnitName' or k == 'CheckInteractDistance' or k == 'GetUnitSpeed') then names[#names + 1] = k end
  end
  for _, k in ipairs(names) do rawset(_G, k, wrapUnit(rawget(_G, k))) end
end
if WD.hasSpellData() then
  local function sp(k) if k == nil then return end return WD.spell(k) end
  local function link(id, name) return '|cff71d5ff|Hspell:' .. id .. ':0|h[' .. name .. ']|h|r' end
  local CS = rawget(_G, 'C_Spell') or C_Spell
  if type(CS) == 'table' then
    local S = {}
    S.GetSpellInfo = function(k) local id, name, _, icon = sp(k) if not id then return nil end return { name = name, iconID = icon, originalIconID = icon, castTime = 0, minRange = 0, maxRange = 0, spellID = id } end
    S.GetSpellName = function(k) local _, name = sp(k) return name end
    S.GetSpellTexture = function(k) local id, _, _, icon = sp(k) if id then return icon, icon end end
    S.GetSpellSubtext = function(k) local id, _, sub = sp(k) if id then return sub end end
    S.DoesSpellExist = function(k) return sp(k) ~= nil end
    S.GetSpellIDForSpellIdentifier = function(k) return (sp(k)) end
    S.IsSpellPassive = function(k) local id, _, _, _, at = sp(k) return id ~= nil and bit.band(at, 0x40) ~= 0 end
    S.GetSpellLink = function(k) local id, name = sp(k) if id then return link(id, name) end end
    S.GetSpellLevelLearned = function(k) local id = sp(k) return id and WD.spellLevel(id) or 0 end
    S.IsSpellDataCached = function(k) return sp(k) ~= nil end
    S.RequestLoadSpellData = function() end
    S.GetSpellDescription = function(k) if sp(k) then return '' end end
    S.GetBaseSpell = function(k) return (sp(k)) end
    S.GetOverrideSpell = function(k) return (sp(k)) end
    for k, f in pairs(S) do rawset(CS, k, f) end
  end
  local function item(i) return WD.bookAt(i) end
  local CB = rawget(_G, 'C_SpellBook') or C_SpellBook
  if type(CB) == 'table' then
    local B = {}
    local function skillIndexOf(slot) for t = 1, WD.tabN() do local _, _, off, n = WD.tab(t) if slot > off and slot <= off + n then return t end end end
    B.GetNumSpellBookSkillLines = function() return WD.tabN() end
    B.GetSpellBookSkillLineInfo = function(t) local name, icon, off, n = WD.tab(t) if not name then return nil end return { name = name, iconID = icon, itemIndexOffset = off, numSpellBookItems = n, isGuild = false, shouldHide = false } end
    B.GetSpellBookItemInfo = function(i, bank) if bank == 1 then return nil end local id = item(i) if not id then return nil end local _, name, sub, icon, at = WD.spell(id) return { actionID = id, spellID = id, itemType = 1, name = name, subName = sub, iconID = icon, isPassive = bit.band(at, 0x40) ~= 0, isOffSpec = false, skillLineIndex = skillIndexOf(i) } end
    B.GetSpellBookItemName = function(i, bank) if bank == 1 then return nil end local id = item(i) if not id then return nil end local _, name, sub = WD.spell(id) return name, sub end
    B.GetSpellBookItemTexture = function(i, bank) if bank == 1 then return nil end local id = item(i) if not id then return nil end local _, _, _, icon = WD.spell(id) return icon end
    B.GetSpellBookItemLevelLearned = function(i, bank) local id = bank ~= 1 and item(i) return id and WD.spellLevel(id) or 0 end
    B.GetSpellBookItemLink = function(i, bank) local id = bank ~= 1 and item(i) if id then local _, name = WD.spell(id) return link(id, name), id end end
    B.GetSpellBookItemSkillLineIndex = function(i, bank) if bank ~= 1 then return skillIndexOf(i) end end
    B.IsSpellBookItemPassive = function(i, bank) local id = bank ~= 1 and item(i) if not id then return false end local _, _, _, _, at = WD.spell(id) return bit.band(at, 0x40) ~= 0 end
    B.IsSpellBookItemOffSpec = function() return false end
    B.IsSpellBookItemLowRank = function() return false end
    B.GetSkillLineIndexByID = function(line) for t = 1, WD.tabN() do local _, _, _, _, l = WD.tab(t) if l == line then return t end end end
    B.FindSpellBookSlotForSpell = function(k) local id = sp(k) if not id then return nil end for i = 1, WD.bookN() do if WD.bookAt(i) == id then return i, 0 end end end
    B.IsSpellInSpellBook = function(k) return B.FindSpellBookSlotForSpell(k) ~= nil end
    B.IsSpellKnown = function(k, bank) if bank == 1 then return false end local id = sp(k) return id ~= nil and WD.spellKnown(id) end
    B.IsSpellKnownOrInSpellBook = B.IsSpellKnown
    B.HasPetSpells = function() return nil end
    B.GetCurrentLevelSpells = function(lvl) local r, i = {}, 1 while true do local id = WD.lvlSpell(lvl, i) if not id then break end r[i] = id i = i + 1 end return r end
    for k, f in pairs(B) do rawset(CB, k, f) end
  end
  rawset(_G, 'IsSpellKnown', function(id, pet) if pet then return false end return WD.spellKnown(id) end)
  rawset(_G, 'IsPlayerSpell', function(id) return WD.spellKnown(id) end)
  rawset(_G, 'IsSpellKnownOrOverridesKnown', function(id, pet) if pet then return false end return WD.spellKnown(id) end)
end

rawset(_G, "WD_FNS", nil)
