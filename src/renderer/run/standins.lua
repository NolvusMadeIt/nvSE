local A = WD_APIDEF or {}
local noop = function() end
local function nsIndex(name)
  return function(t, k)
    local f = A[name .. '.' .. k] or noop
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
    if type(k) == 'string' and k:sub(1, 2) == 'C_' and type(v) == 'table' then setmetatable(v, { __index = nsIndex(k) }) end
    return v
  end
  if type(k) ~= 'string' then return nil end
  if A[k] then rawset(t, k, A[k]) return A[k] end
  if k:sub(1, 2) == 'C_' then
    for full in pairs(A) do
      if full:sub(1, #k + 1) == k .. '.' then local ns = setmetatable({}, { __index = nsIndex(k) }) rawset(t, k, ns) return ns end
    end
  end
end })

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

def('UnitXP', function(u) return 18450 end)
def('UnitXPMax', function(u) return 52300 end)
def('GetXPExhaustion', function() return 9000 end)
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
def('GetChatWindowInfo', function(i) i = i or 0 return i == 1 and 'General' or (i == 2 and 'Combat Log' or ''), 14, 0, 0, 0, 1, (i or 0) <= 2, false, 0, false end)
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
defNS('C_EventUtils', 'IsEventValid', function(e) return type(e) == 'string' and WD_isEvent(e) end)
defNS('C_EventUtils', 'IsCallbackEvent', function() return false end)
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
function AnimGroup:CreateAnimation(atype, name)
  local a = setmetatable({ _otype = atype or 'Animation', _name = name, _group = self, dur = 0, delay = 0, enddelay = 0, order = 1 }, AMT)
  if name then _G[name] = a end
  self._anims[#self._anims + 1] = a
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
function Anim:SetTarget(t) self._target = t end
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
WD_method('CreateAnimationGroup', function(self, name)
  local g = setmetatable({ _otype = 'AnimationGroup', _name = name, _parent = self, _anims = {} }, AGMT)
  if name then _G[name] = g end
  local list = rawget(self, '__animgroups') or {}
  list[#list + 1] = g
  rawset(self, '__animgroups', list)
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
  C_CVar.GetCVarDefault = C_CVar.GetCVarDefault or function(n) return defaults[n] or '0' end
  GetCVarDefault = GetCVarDefault or C_CVar.GetCVarDefault
end

Enum.PlayerSwingType = Enum.PlayerSwingType or { MainHand = 0, OffHand = 1, Ranged = 2 }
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
    mm.GetZoom = mm.GetZoom or function() return zoom end
    mm.SetZoom = mm.SetZoom or function(_, z) zoom = z end
    mm.GetZoomLevels = mm.GetZoomLevels or function() return 6 end
    mm.GetPingPosition = mm.GetPingPosition or function() return 0, 0 end
    mm.PingLocation = mm.PingLocation or function() end
    mm.SetMaskTexture = mm.SetMaskTexture or function() end
    mm.SetBlipTexture = mm.SetBlipTexture or function() end
    mm.SetArchBlobRingScalar = mm.SetArchBlobRingScalar or function() end
    mm.SetQuestBlobRingScalar = mm.SetQuestBlobRingScalar or function() end
    mm.SetTaskBlobRingScalar = mm.SetTaskBlobRingScalar or function() end
    mm.UpdateBlips = mm.UpdateBlips or function() end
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
    wm.AddDataProvider = function(self, p) self.dataProviders[p] = true if p.SetMap then pcall(p.SetMap, p, self) end if p.OnAdded then pcall(p.OnAdded, p, self) end end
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
  for _, n in ipairs({ 'QuestRewardCompleteButton_OnClick', 'QuestInfo_GetRewardButton', 'QuestInfo_Display', 'QuestFrame_OnShow', 'QuestFrameProgressItems_Update', 'SetItemRef', 'ChatEdit_InsertLink', 'ChatEdit_GetActiveWindow', 'ChatFrame_OpenChat', 'GameTooltip_Hide', 'GameTooltip_SetDefaultAnchor', 'GameTooltip_AddQuestRewardsToTooltip', 'RaiseFrameLevel', 'LowerFrameLevel', 'AnimateCalloutA', 'TaxiRequestEarlyLanding', 'GroupLootFrame_SetupItemDisplay', 'GroupLootFrame_OnShow', 'StaticPopup_Show', 'StaticPopup_Hide', 'StaticPopup_Visible', 'ToggleWorldMap', 'ToggleGameMenu', 'ToggleCharacter', 'ToggleFriendsFrame', 'ToggleQuestLog', 'ShowUIPanel', 'HideUIPanel', 'ToggleFrame', 'CloseAllWindows', 'UIParent_ManageFramePositions', 'UpdateUIPanelPositions', 'ContainerFrame_UpdateAll', 'OpenAllBags', 'CloseAllBags', 'ToggleAllBags', 'ToggleBackpack', 'MerchantFrame_Update', 'GossipFrameUpdate', 'QuestLog_Update', 'WorldMapFrame_Update', 'Minimap_OnClick', 'Minimap_ZoomIn', 'Minimap_ZoomOut', 'ChatFrame_AddMessageEventFilter', 'ChatFrame_RemoveMessageEventFilter', 'ChatFrame_OnHyperlinkShow', 'HandleModifiedItemClick', 'DressUpItemLink', 'DressUpLink', 'PlaySoundFile_Old', 'ActionButton_ShowOverlayGlow', 'ActionButton_HideOverlayGlow', 'PaperDollItemSlotButton_Update', 'SetItemButtonTexture', 'SetItemButtonCount', 'SetItemButtonQuality', 'SetItemButtonDesaturated', 'UnitPopup_ShowMenu', 'EasyMenu', 'BNConnected' }) do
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
  Enum.SettingType = Enum.SettingType or { Boolean = 0, Numeric = 1, String = 2 }
  Enum.ItemEnchantType = Enum.ItemEnchantType or { Permanent = 0, Temporary = 1 }
  Enum.GameRule = Enum.GameRule or setmetatable({}, { __index = function(t, k) return 0 end })
  do
    local gsub = string.gsub
    local function fix(r) return (gsub(r, '%%([^%d%%])', '%1')) end
    string.gsub = function(s, p, r, n)
      local ok, a, b = pcall(gsub, s, p, r, n)
      if ok then return a, b end
      if type(r) == 'string' and tostring(a):find("invalid use of '%%' in replacement string") then return gsub(s, p, fix(r), n) end
      error(a, 2)
    end
  end
end
