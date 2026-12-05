local WD = ...
local call, wdprint, wderr, wdev = WD.call, WD.print, WD.err, WD.ev
local rawget, rawset, type, select, pairs, ipairs, tostring, tonumber = rawget, rawset, type, select, pairs, ipairs, tostring, tonumber

unpack = table.unpack
table.getn = function(t) return #t end
table.setn = function() end
loadstring = function(s, name) return load(s, name) end
math.mod = math.fmod
string.gfind = string.gmatch
math.pow = function(a, b) return a ^ b end
local _G = _G
getfenv = function() return _G end
setfenv = function(f) return f end
local ifmt = string.format
string.format = function(f, ...)
  local n = select('#', ...)
  if n == 0 then return ifmt(f) end
  local a = { ... }
  local i = 0
  for spec in string.gmatch(f, '%%[-+ #0]*%d*%.?%d*(%a)') do
    i = i + 1
    local v = a[i]
    if (spec == 'd' or spec == 'i' or spec == 'x' or spec == 'X' or spec == 'c' or spec == 'o') and type(v) == 'number' and math.type(v) == 'float' then
      a[i] = v >= 0 and math.floor(v) or math.ceil(v)
    elseif spec == 'd' and type(v) == 'string' and tonumber(v) then a[i] = math.floor(tonumber(v))
    end
  end
  return ifmt(f, table.unpack(a, 1, n))
end
format = string.format
strlen, strsub, strfind, strmatch, gsub, strrep, strbyte, strchar, strlower, strupper, gmatch, strrev = string.len, string.sub, string.find, string.match, string.gsub, string.rep, string.byte, string.char, string.lower, string.upper, string.gmatch, string.reverse
floor, ceil, abs, min, max, sqrt, sin, cos, tan, exp, log, log10, fmod, random, mod = math.floor, math.ceil, math.abs, math.min, math.max, math.sqrt, math.sin, math.cos, math.tan, math.exp, math.log, function(x) return math.log(x, 10) end, math.fmod, math.random, math.fmod
math.log10 = log10
PI = math.pi
deg, rad = math.deg, math.rad
tinsert, tremove, sort, tconcat = table.insert, table.remove, table.sort, table.concat
function wipe(t) for k in pairs(t) do t[k] = nil end return t end
table.wipe = wipe
function strtrim(s, chars)
  if chars then local p = '[' .. chars:gsub('[%]%-%^]', '%%%0') .. ']'; return (s:gsub('^' .. p .. '+', ''):gsub(p .. '+$', '')) end
  return (s:gsub('^%s+', ''):gsub('%s+$', ''))
end
string.trim = strtrim
function strsplit(sep, s, limit)
  if s == nil then return nil end
  local out, start, n = {}, 1, 0
  while true do
    if limit and n == limit - 1 then out[#out + 1] = s:sub(start); break end
    local i, j = s:find('[' .. sep:gsub('[%]%-%^%%]', '%%%0') .. ']', start)
    if not i then out[#out + 1] = s:sub(start); break end
    out[#out + 1] = s:sub(start, i - 1); n = n + 1; start = j + 1
  end
  return table.unpack(out)
end
string.split = function(s, sep, limit) return strsplit(sep, s, limit) end
function strsplittable(sep, s, limit) return { strsplit(sep, s, limit) } end
function strjoin(sep, ...) local t = {} for i = 1, select('#', ...) do t[i] = tostring((select(i, ...))) end return table.concat(t, sep) end
string.join = strjoin
function strconcat(...) return strjoin('', ...) end
function tostringall(...) local n = select('#', ...) if n == 0 then return end local t = {} for i = 1, n do t[i] = tostring((select(i, ...))) end return table.unpack(t, 1, n) end
function strcmputf8i(a, b) a, b = a:lower(), b:lower() return a < b and -1 or a > b and 1 or 0 end
function tContains(t, v) for _, x in pairs(t) do if x == v then return true end end return false end
function tIndexOf(t, v) for i, x in ipairs(t) do if x == v then return i end end end
function tInvert(t) local o = {} for k, v in pairs(t) do o[v] = k end return o end
function CopyTable(t, shallow) local o = {} for k, v in pairs(t) do o[k] = (type(v) == 'table' and not shallow and rawget(v, 0) == nil) and CopyTable(v) or v end return o end
function GetTime() return WD.now() end
function GetTimePreciseSec() return WD.now() end
function debugprofilestop() return WD.now() * 1000 end
function debugstack() return debug.traceback('', 2) end
function geterrorhandler() return function(e) wderr(tostring(e), debug.traceback('', 2)) end end
function seterrorhandler() end
function securecall(f, ...) if type(f) == 'string' then f = _G[f] end return select(2, xpcall(f, geterrorhandler(), ...)) end
function securecallfunction(f, ...) return securecall(f, ...) end
function secureexecuterange(t, f, ...) for k, v in pairs(t) do securecall(f, k, v, ...) end end
function issecure() return false end
function GetCurrentEnvironment() return _G end
C_UIColor = C_UIColor or { GetColors = function() return {} end }
function SetCurrentEnvironment() end
function issecurevariable() return false, nil end
function InCombatLockdown() return false end
function hooksecurefunc(a, b, c)
  local t, name, fn = _G, a, b
  if type(a) == 'table' then t, name, fn = a, b, c end
  local orig = t[name]
  if type(orig) ~= 'function' then error("hooksecurefunc(): " .. tostring(name) .. " is not a function", 2) end
  rawset(t, name, function(...) local r = table.pack(orig(...)) fn(...) return table.unpack(r, 1, r.n) end)
end
function forceinsecure() end
function Mixin(o, ...) for i = 1, select('#', ...) do local m = select(i, ...) if m then for k, v in pairs(m) do o[k] = v end end end return o end
function CreateFromMixins(...) return Mixin({}, ...) end
function CreateAndInitFromMixin(m, ...) local o = CreateFromMixins(m) o:Init(...) return o end
local function noop() end
nop = noop

-- objects
local objs, scripts, evreg, hooks = {}, {}, {}, {}
local TYPEMETA = {}
local warned = {}
local KNOWN = WD.known
local LUAM = {}
local function meta(otype)
  local m = TYPEMETA[otype]
  if m then return m end
  local cache = {}
  m = { __index = function(t, k)
    local f = LUAM[k]
    if f then return f end
    f = cache[k]
    if f then return f end
    if type(k) ~= 'string' then return nil end
    local how = KNOWN(otype, k)
    if how == 1 then
      f = function(self, ...) return call(rawget(self, 0), k, ...) end
    elseif how == 2 then
      f = function(self) if not warned[k] then warned[k] = true WD.warn(otype .. ':' .. k .. '() is not simulated in Run mode; it does nothing here.') end end
    else return nil end
    cache[k] = f
    return f
  end, __otype = otype }
  TYPEMETA[otype] = m
  return m
end
local function obj(id) return objs[id] end
WD.objfn(obj)

function WD_reg(id, otype, name, parentId, parentKey)
  local o = setmetatable({ [0] = id }, meta(otype))
  objs[id] = o
  if name and name ~= '' then _G[name] = o end
  if parentId and parentKey and objs[parentId] then rawset(objs[parentId], parentKey, o) end
  return o
end

local function safe(f, ...) return xpcall(f, function(e) wderr(tostring(e), debug.traceback('', 2)) return e end, ...) end
WD_safe = safe

local function runScript(o, h, ...)
  local s = scripts[o]
  local f = s and s[h]
  if f then safe(f, o, ...) end
  local hk = hooks[o] and hooks[o][h]
  if hk then for _, g in ipairs(hk) do safe(g, o, ...) end end
end
function WD_fire(id, h, ...) local o = objs[id] if o then runScript(o, h, ...) end end
function WD_has(id, h) local o = objs[id] return o and ((scripts[o] and scripts[o][h]) or (hooks[o] and hooks[o][h])) and true or false end

local MOUSE = { OnEnter = 1, OnLeave = 1, OnMouseDown = 1, OnMouseUp = 1, OnClick = 0, OnDragStart = 1, OnDragStop = 1, OnMouseWheel = 2, OnKeyDown = 3, OnKeyUp = 3 }
function LUAM.SetScript(self, h, f)
  scripts[self] = scripts[self] or {}
  scripts[self][h] = f
  if h ~= 'OnClick' then hooks[self] = hooks[self] or {} hooks[self][h] = nil end
  call(rawget(self, 0), '__script', h, f ~= nil, MOUSE[h])
end
function LUAM.GetScript(self, h) return scripts[self] and scripts[self][h] end
local ATTR = setmetatable({}, { __mode = 'k' })
function LUAM.SetAttribute(self, k, v) local a = ATTR[self] if not a then a = {} ATTR[self] = a end a[k] = v local h = LUAM.GetScript(self, 'OnAttributeChanged') if h then h(self, k, v) end end
function LUAM.GetAttribute(self, k) local a = ATTR[self] return a and a[k] end
function LUAM.SetAttributeNoHandler(self, k, v) local a = ATTR[self] if not a then a = {} ATTR[self] = a end a[k] = v end
function LUAM.HasScript(self, h) return true end
function LUAM.HookScript(self, h, f)
  if not (scripts[self] and scripts[self][h]) then return LUAM.SetScript(self, h, f) end
  hooks[self] = hooks[self] or {}
  hooks[self][h] = hooks[self][h] or {}
  table.insert(hooks[self][h], f)
end
function LUAM.RegisterEvent(self, ev) evreg[ev] = evreg[ev] or {} if not evreg[ev][self] then evreg[ev][self] = true wdev(ev, 1) end return true end
LUAM.RegisterUnitEvent = function(self, ev) return LUAM.RegisterEvent(self, ev) end
function LUAM.UnregisterEvent(self, ev) if evreg[ev] and evreg[ev][self] then evreg[ev][self] = nil wdev(ev, -1) end end
function LUAM.UnregisterAllEvents(self) for ev, t in pairs(evreg) do if t[self] then t[self] = nil wdev(ev, -1) end end end
function LUAM.IsEventRegistered(self, ev) return evreg[ev] and evreg[ev][self] and true or false end
function LUAM.RegisterAllEvents() end
function LUAM.GetObjectType(self) return getmetatable(self).__otype end
function LUAM.IsObjectType(self, t)
  local ot = getmetatable(self).__otype
  if ot == t then return true end
  local isFrame = ot ~= 'Texture' and ot ~= 'FontString' and ot ~= 'Line' and ot ~= 'MaskTexture'
  if t == 'Region' or t == 'ScriptRegion' or t == 'Object' then return true end
  if t == 'Frame' then return isFrame end
  if t == 'Button' then return ot == 'CheckButton' end
  if t == 'Texture' then return ot == 'Line' or ot == 'MaskTexture' end
  return false
end
function LUAM.IsForbidden() return false end
function LUAM.IsProtected() return false, false end
function LUAM.CanChangeProtectedState() return true end
function LUAM.GetDebugName(self) return self:GetName() or tostring(self) end

function WD_event(ev, ...)
  local t = evreg[ev]
  if not t then return 0 end
  local list = {}
  for o in pairs(t) do list[#list + 1] = o end
  for _, o in ipairs(list) do if t[o] then runScript(o, 'OnEvent', ev, ...) end end
  return #list
end

-- timers and OnUpdate
local timers = {}
local function addTimer(d, f, iters, handle)
  local t = { at = WD.now() + math.max(0, d or 0), f = f, d = d, iters = iters, h = handle }
  timers[#timers + 1] = t
  return t
end
local TimerMT = { __index = { Cancel = function(self) self._c = true end, IsCancelled = function(self) return self._c == true end } }
C_Timer = {
  After = function(d, f) addTimer(d, f, 1) end,
  NewTimer = function(d, f) local h = setmetatable({}, TimerMT) addTimer(d, f, 1, h) return h end,
  NewTicker = function(d, f, n) local h = setmetatable({}, TimerMT) addTimer(d, f, n or -1, h) return h end,
}
local updaters = {}
function WD_updater(id, on) local o = objs[id] if o then updaters[o] = on or nil end end
function WD_tick(elapsed)
  local now = WD.now()
  local due = {}
  for i = #timers, 1, -1 do
    local t = timers[i]
    if t.h and t.h._c then table.remove(timers, i)
    elseif t.at <= now then due[#due + 1] = t end
  end
  for _, t in ipairs(due) do
    safe(t.f, t.h)
    if t.iters > 0 then t.iters = t.iters - 1 end
    if t.iters == 0 or (t.h and t.h._c) then for i, x in ipairs(timers) do if x == t then table.remove(timers, i) break end end
    else t.at = now + math.max(0.001, t.d) end
  end
  local list = {}
  for o in pairs(updaters) do list[#list + 1] = o end
  for _, o in ipairs(list) do if call(rawget(o, 0), 'IsVisible') then runScript(o, 'OnUpdate', elapsed) end end
end

-- chat and slash commands
local function chatAdd(msg, r, g, b) wdprint(tostring(msg)) end
local ChatMT = { __index = function(t, k) return function() end end }
DEFAULT_CHAT_FRAME = setmetatable({ AddMessage = function(self, msg, r, g, b) chatAdd(msg, r, g, b) end, GetName = function() return 'ChatFrame1' end }, ChatMT)
ChatFrame1 = DEFAULT_CHAT_FRAME
SELECTED_CHAT_FRAME = DEFAULT_CHAT_FRAME
DEFAULT_CHAT_FRAME.editBox = setmetatable({}, ChatMT)
function print(...) local t = {} for i = 1, select('#', ...) do t[i] = tostring((select(i, ...))) end wdprint(table.concat(t, ' ')) end
SlashCmdList = {}
hash_SlashCmdList = {}
local function serialize(v, ind, seen)
  local tv = type(v)
  if tv == 'string' then return string.format('%q', v) end
  if tv == 'number' then if v ~= v or v == math.huge or v == -math.huge then return '0' end return (math.type(v) == 'integer' or v ~= math.floor(v)) and tostring(v) or string.format('%d', v) end
  if tv == 'boolean' then return tostring(v) end
  if tv ~= 'table' or rawget(v, 0) ~= nil then return nil end
  if seen[v] then return nil end
  seen[v] = true
  local keys = {}
  for k in pairs(v) do if type(k) == 'string' or type(k) == 'number' or type(k) == 'boolean' then keys[#keys + 1] = k end end
  table.sort(keys, function(a, b) local ta, tb = type(a), type(b) if ta ~= tb then return ta < tb end if ta == 'boolean' then return tostring(a) < tostring(b) end return a < b end)
  local parts = {}
  local pad = string.rep('\t', ind + 1)
  for _, k in ipairs(keys) do
    local s = serialize(v[k], ind + 1, seen)
    if s then parts[#parts + 1] = pad .. '[' .. (type(k) == 'string' and string.format('%q', k) or tostring(k)) .. '] = ' .. s .. ',' end
  end
  seen[v] = nil
  if #parts == 0 then return '{\n' .. string.rep('\t', ind) .. '}' end
  return '{\n' .. table.concat(parts, '\n') .. '\n' .. string.rep('\t', ind) .. '}'
end
function WD_dumpsv(...)
  local out = {}
  for i = 1, select('#', ...) do
    local n = select(i, ...)
    local s = serialize(_G[n], 0, {})
    out[#out + 1] = n .. ' = ' .. (s or 'nil')
  end
  return table.concat(out, '\n') .. '\n'
end
local function dump(v)
  local s = serialize(v, 0, {})
  return s or tostring(v)
end
function WD_slash(line)
  local cmd, rest = line:match('^(/%S+)%s*(.-)%s*$')
  if not cmd then return false end
  local lc = cmd:lower()
  if lc == '/run' or lc == '/script' then
    local f, e = load(rest, '=/run')
    if not f then wderr(e, '') return true end
    safe(f) return true
  end
  if lc == '/dump' then
    local f, e = load('return ' .. rest, '=/dump')
    if not f then wderr(e, '') return true end
    local r = table.pack(safe(f))
    if r[1] then wdprint('Dump: ' .. rest) for i = 2, r.n do wdprint('[' .. (i - 1) .. ']=' .. dump(r[i])) end if r.n < 2 then wdprint('empty result') end end
    return true
  end
  if lc == '/reload' or lc == '/reloadui' then WD.reload() return true end
  for key, fn in pairs(SlashCmdList) do
    local i = 1
    while true do
      local s = _G['SLASH_' .. key .. i]
      if not s then break end
      if s:lower() == lc then safe(fn, rest, DEFAULT_CHAT_FRAME.editBox) return true end
      i = i + 1
    end
  end
  wdprint('Type "/help" for a listing of a few commands.')
  return false
end
function WD_slashes()
  local out = {}
  for key in pairs(SlashCmdList) do
    local i = 1
    while true do local s = _G['SLASH_' .. key .. i] if not s then break end out[#out + 1] = s i = i + 1 end
  end
  table.sort(out)
  return table.concat(out, '\n')
end

UISpecialFrames = {}
function WD_escape()
  for i = #UISpecialFrames, 1, -1 do
    local f = _G[UISpecialFrames[i]]
    if f and f.IsShown and f:IsShown() then f:Hide() return true end
  end
  return false
end

-- frame creation
function CreateFrame(ftype, name, parent, template, id)
  if parent ~= nil and (type(parent) ~= 'table' or rawget(parent, 0) == nil) then
    if type(parent) == 'string' and _G[parent] then parent = _G[parent] else error('CreateFrame: Couldn\'t find parent frame "' .. tostring(parent) .. '"', 2) end
  end
  local okType = WD.frameType(ftype)
  if not okType then error('CreateFrame: Unknown frame type \'' .. tostring(ftype) .. '\'', 2) end
  local rid = WD.create(ftype, name, parent and rawget(parent, 0) or nil, template)
  local o = objs[rid]
  if id then o:SetID(id) end
  WD.postCreate(rid)
  return o
end
function CreateFramePool() return { Acquire = function() end, ReleaseAll = function() end } end
function GetMouseFocus() return objs[WD.mouseFocus()] end
function GetMouseFoci() return { GetMouseFocus() } end
function GetCursorPosition() return WD.cursor() end
function GetScreenWidth() return (WD.screen()) end
function GetScreenHeight() return select(2, WD.screen()) end
function EnumerateFrames(f) return objs[WD.nextFrame(f and rawget(f, 0) or 0)] end
function IsShiftKeyDown() return WD.mod('shift') end
function IsControlKeyDown() return WD.mod('ctrl') end
function IsAltKeyDown() return WD.mod('alt') end
function IsModifierKeyDown() return WD.mod('shift') or WD.mod('ctrl') or WD.mod('alt') end
function IsLeftShiftKeyDown() return WD.mod('shift') end
function IsMouseButtonDown() return false end
function GetCVar(n) return WD.cvar(n) end
function GetCVarBool(n) local v = WD.cvar(n) return v == '1' or v == 'true' end
function SetCVar(n, v) WD.setcvar(n, tostring(v)) end
C_CVar = { GetCVar = GetCVar, GetCVarBool = GetCVarBool, SetCVar = SetCVar }
function WD_rawcvar(n) return WD.cvar(n) end
function PlaySound() return true, 0 end
function PlaySoundFile() return true, 0 end
function StopSound() end
function PlayMusic() end
function StopMusic() end
function ReloadUI() WD.reload() end
function CloseAllWindows() return WD_escape() end
function UIParent_OnEvent() end
function ShowUIPanel(f) if f then f:Show() end end
function HideUIPanel(f) if f then f:Hide() end end
function ToggleFrame(f) if f:IsShown() then f:Hide() else f:Show() end end
function GetLocale() return 'enUS' end
function GetBuildInfo() return WD.build() end
function IsLoggedIn() return WD.loggedIn() end
function GetFramerate() return 60 end
function GetNetStats() return 0, 0, 30, 30 end
function GetGameTime() local d = date('*t') return d.hour, d.min end
function GetServerTime() return os.time() end
time = os.time
date = os.date
difftime = os.difftime
function GetRealmName() return WD.player('realm') end
function GetNormalizedRealmName() return (WD.player('realm'):gsub('[%s%-]', '')) end
function GetCurrentRegion() return 1 end
function GetCurrentRegionName() return 'US' end
local function isPlayer(u) return u == 'player' or u == WD.player('name') end
function UnitName(u) if isPlayer(u) then return WD.player('name'), nil end return nil end
function UnitFullName(u) if isPlayer(u) then return WD.player('name'), GetNormalizedRealmName() end end
function UnitGUID(u) if isPlayer(u) then return 'Player-0000-00000001' end end
function UnitClass(u) if isPlayer(u) then return WD.player('className'), WD.player('class'), WD.player('classID') end end
function UnitClassBase(u) if isPlayer(u) then return WD.player('class'), WD.player('classID') end end
function UnitRace(u) if isPlayer(u) then return WD.player('race'), WD.player('raceFile'), WD.player('raceID') end end
function UnitLevel(u) if isPlayer(u) then return WD.player('level') end return 0 end
function UnitEffectiveLevel(u) return UnitLevel(u) end
function UnitFactionGroup(u) if isPlayer(u) then return WD.player('faction'), WD.player('faction') end end
function UnitSex(u) return 2 end
function UnitExists(u) return isPlayer(u) end
function UnitIsPlayer(u) return isPlayer(u) end
function UnitIsUnit(a, b) return isPlayer(a) and isPlayer(b) end
function UnitIsDeadOrGhost() return false end
function UnitIsDead() return false end
function UnitAffectingCombat() return false end
function UnitHealth(u) return isPlayer(u) and 100000 or 0 end
function UnitHealthMax(u) return isPlayer(u) and 100000 or 0 end
function UnitPower(u) return isPlayer(u) and 100 or 0 end
function UnitPowerMax(u) return isPlayer(u) and 100 or 0 end
function UnitPowerType() return 0, 'MANA' end
function UnitInParty() return false end
function UnitInRaid() return nil end
function IsInGroup() return false end
function IsInRaid() return false end
function IsInGuild() return false end
function IsInInstance() return false, 'none' end
function GetNumGroupMembers() return 0 end
function GetSpecialization() return 1 end
function GetMoney() return 0 end
function GetLocale() return 'enUS' end
function IsMacClient() return false end
function IsWindowsClient() return true end
function IsTestBuild() return false end
function C_Map_Stub() end
local function stubNS(fields) return setmetatable(fields or {}, { __index = function(t, k) return function() end end }) end
C_AddOns = {
  GetAddOnMetadata = function(a, k) return WD.meta(a, k) end,
  IsAddOnLoaded = function(a) return WD.isLoaded(a) end,
  LoadAddOn = function(a) return WD.isLoaded(a), nil end,
  GetNumAddOns = function() return 1 end,
  GetAddOnInfo = function(i) return WD.addonName(), WD.meta(WD.addonName(), 'Title'), WD.meta(WD.addonName(), 'Notes'), true, nil, 'INSECURE', false end,
  GetAddOnEnableState = function() return 2 end,
  IsAddOnLoadOnDemand = function() return false end,
  DoesAddOnExist = function(a) return WD.isLoaded(a) end,
  EnableAddOn = function() end, DisableAddOn = function() end,
}
GetAddOnMetadata = C_AddOns.GetAddOnMetadata
IsAddOnLoaded = C_AddOns.IsAddOnLoaded
LoadAddOn = C_AddOns.LoadAddOn
GetNumAddOns = C_AddOns.GetNumAddOns
GetAddOnInfo = C_AddOns.GetAddOnInfo
C_ChatInfo = stubNS({ RegisterAddonMessagePrefix = function() return true end, SendAddonMessage = function() return 0 end, IsAddonMessagePrefixRegistered = function() return true end })
RegisterAddonMessagePrefix = C_ChatInfo.RegisterAddonMessagePrefix
SendAddonMessage = C_ChatInfo.SendAddonMessage
function SendChatMessage(msg, chan) wdprint('[' .. tostring(chan or 'SAY') .. '] ' .. tostring(msg)) end
C_Map = stubNS({ GetBestMapForUnit = function() return 84 end, GetPlayerMapPosition = function() return nil end, GetMapInfo = function(id) return { mapID = id, name = 'Stormwind City', mapType = 3, parentMapID = 13 } end })
C_Item = stubNS()
C_Spell = stubNS()
C_Container = stubNS({ GetContainerNumSlots = function() return 0 end })
C_QuestLog = stubNS({ GetNumQuestLogEntries = function() return 0, 0 end })
C_EncodingUtil = nil
C_Seasons = stubNS({ HasActiveSeason = function() return false end })
Settings = stubNS({ RegisterCanvasLayoutCategory = function(f, name) return { ID = name, GetID = function() return name end } end, RegisterVerticalLayoutCategory = function(name) return { ID = name, GetID = function() return name end } end, RegisterAddOnCategory = function() end, OpenToCategory = function() end })
function InterfaceOptions_AddCategory() end
function InterfaceOptionsFrame_OpenToCategory() end
Enum = Enum or {}
LE_PARTY_CATEGORY_HOME, LE_PARTY_CATEGORY_INSTANCE = 1, 2
WOW_PROJECT_MAINLINE, WOW_PROJECT_CLASSIC, WOW_PROJECT_BURNING_CRUSADE_CLASSIC, WOW_PROJECT_WRATH_CLASSIC, WOW_PROJECT_CATACLYSM_CLASSIC, WOW_PROJECT_MISTS_CLASSIC = 1, 2, 5, 11, 14, 19
WOW_PROJECT_ID = WD.projectId()

do
  local M = 0xFFFFFFFF
  local function u(x) return math.floor(tonumber(x) or 0) & M end
  local function s32(x) x = x & M if x >= 0x80000000 then return x - 0x100000000 end return x end
  bit = {
    band = function(a, ...) local r = u(a) for i = 1, select('#', ...) do r = r & u((select(i, ...))) end return s32(r) end,
    bor = function(a, ...) local r = u(a) for i = 1, select('#', ...) do r = r | u((select(i, ...))) end return s32(r) end,
    bxor = function(a, ...) local r = u(a) for i = 1, select('#', ...) do r = r ~ u((select(i, ...))) end return s32(r) end,
    bnot = function(a) return s32(~u(a)) end,
    lshift = function(a, n) return s32(u(a) << (u(n) & 31)) end,
    rshift = function(a, n) return s32(u(a) >> (u(n) & 31)) end,
    arshift = function(a, n) local x = s32(u(a)) return s32(x >> (u(n) & 31) | (x < 0 and ~(M >> (u(n) & 31)) or 0)) end,
    mod = function(a, b) return math.fmod(a, b) end,
    tobit = function(a) return s32(u(a)) end,
    tohex = function(a, n) return string.format('%0' .. (n or 8) .. 'x', u(a)) end,
  }
  function strlenutf8(s) local _, n = tostring(s):gsub('[^\128-\191]', '') return n end
end

do
  local kb = 20480
  function collectgarbage(opt, arg)
    opt = opt or "collect"
    if opt == "count" then return kb, 0 end
    if opt == "isrunning" then return true end
    if opt == "step" then return true end
    if opt == "setpause" or opt == "setstepmul" then return 100 end
    if opt == "incremental" or opt == "generational" then return "incremental" end
    return 0
  end
  function gcinfo() return kb end
end
RAID_CLASS_COLORS = {}
for _, c in ipairs({ { 'WARRIOR', 0.78, 0.61, 0.43, 'ffc69b6d' }, { 'PALADIN', 0.96, 0.55, 0.73, 'fff48cba' }, { 'HUNTER', 0.67, 0.83, 0.45, 'ffaad372' }, { 'ROGUE', 1, 0.96, 0.41, 'fffff468' }, { 'PRIEST', 1, 1, 1, 'ffffffff' }, { 'DEATHKNIGHT', 0.77, 0.12, 0.23, 'ffc41e3a' }, { 'SHAMAN', 0, 0.44, 0.87, 'ff0070dd' }, { 'MAGE', 0.25, 0.78, 0.92, 'ff3fc7eb' }, { 'WARLOCK', 0.53, 0.53, 0.93, 'ff8788ee' }, { 'MONK', 0, 1, 0.6, 'ff00ff98' }, { 'DRUID', 1, 0.49, 0.04, 'ffff7c0a' }, { 'DEMONHUNTER', 0.64, 0.19, 0.79, 'ffa330c9' }, { 'EVOKER', 0.2, 0.58, 0.5, 'ff33937f' } }) do
  RAID_CLASS_COLORS[c[1]] = { r = c[2], g = c[3], b = c[4], colorStr = c[5] }
end
NORMAL_FONT_COLOR_CODE, HIGHLIGHT_FONT_COLOR_CODE, RED_FONT_COLOR_CODE, GREEN_FONT_COLOR_CODE, GRAY_FONT_COLOR_CODE, FONT_COLOR_CODE_CLOSE = '|cffffd200', '|cffffffff', '|cffff2020', '|cff20ff20', '|cff808080', '|r'
OKAY, CANCEL, YES, NO, ACCEPT, CLOSE, DEFAULT, RESET, SETTINGS, ENABLE, DISABLE, NONE = 'Okay', 'Cancel', 'Yes', 'No', 'Accept', 'Close', 'Default', 'Reset', 'Settings', 'Enable', 'Disable', 'None'
StaticPopupDialogs = {}
function StaticPopup_Show(which, a1, a2, data) local d = StaticPopupDialogs[which] if d then wdprint('[Popup] ' .. string.format(d.text or which, a1 or '', a2 or '')) end end
function StaticPopup_Hide() end

function WD_tooltip(tt)
  local lines, nl = {}, 0
  local function line(i)
    local p = lines[i]
    if p then return p end
    local L = _G[tt:GetName() .. 'TextLeft' .. i] or tt:CreateFontString(tt:GetName() .. 'TextLeft' .. i, 'ARTWORK', i == 1 and 'GameTooltipHeaderText' or 'GameTooltipText')
    local R = _G[tt:GetName() .. 'TextRight' .. i] or tt:CreateFontString(tt:GetName() .. 'TextRight' .. i, 'ARTWORK', i == 1 and 'GameTooltipHeaderText' or 'GameTooltipText')
    p = { L, R }
    lines[i] = p
    return p
  end
  local function layout()
    local w, h = 0, 0
    for i = 1, nl do
      local L, R = lines[i][1], lines[i][2]
      L:ClearAllPoints()
      L:SetPoint('TOPLEFT', tt, 'TOPLEFT', 10, -10 - h)
      R:ClearAllPoints()
      R:SetPoint('TOPRIGHT', tt, 'TOPRIGHT', -10, -10 - h)
      local lw = L:GetStringWidth() + (R:IsShown() and (R:GetStringWidth() + 20) or 0)
      if lw > w then w = lw end
      h = h + L:GetStringHeight() + 2
    end
    for i = nl + 1, #lines do lines[i][1]:Hide() lines[i][2]:Hide() end
    tt:SetSize(math.max(w + 20, 40), h + 18)
  end
  local function add(l, r, cl, cr, wrap)
    nl = nl + 1
    local p = line(nl)
    p[1]:SetText(l or '') p[1]:SetTextColor(cl[1], cl[2], cl[3]) p[1]:Show()
    if r then p[2]:SetText(r) p[2]:SetTextColor(cr[1], cr[2], cr[3]) p[2]:Show() else p[2]:SetText('') p[2]:Hide() end
    layout()
  end
  local owner
  rawset(tt, 'SetOwner', function(self, o, anchor, x, y)
    owner = o
    nl = 0
    self:ClearAllPoints()
    anchor = anchor or 'ANCHOR_LEFT'
    if anchor == 'ANCHOR_NONE' or anchor == 'ANCHOR_PRESERVE' then return end
    if anchor == 'ANCHOR_CURSOR' or anchor == 'ANCHOR_CURSOR_RIGHT' then local cx, cy = GetCursorPosition() local s = UIParent:GetEffectiveScale() self:SetPoint('BOTTOMLEFT', UIParent, 'BOTTOMLEFT', cx / s + (x or 0), cy / s + (y or 0)) return end
    local map = { ANCHOR_RIGHT = { 'BOTTOMLEFT', 'TOPRIGHT' }, ANCHOR_LEFT = { 'BOTTOMRIGHT', 'TOPLEFT' }, ANCHOR_TOP = { 'BOTTOM', 'TOP' }, ANCHOR_BOTTOM = { 'TOP', 'BOTTOM' }, ANCHOR_TOPLEFT = { 'BOTTOMLEFT', 'TOPLEFT' }, ANCHOR_TOPRIGHT = { 'BOTTOMRIGHT', 'TOPRIGHT' }, ANCHOR_BOTTOMLEFT = { 'TOPRIGHT', 'BOTTOMLEFT' }, ANCHOR_BOTTOMRIGHT = { 'TOPLEFT', 'BOTTOMRIGHT' } }
    local m = map[anchor] or map.ANCHOR_LEFT
    self:SetPoint(m[1], o, m[2], x or 0, y or 0)
  end)
  rawset(tt, 'GetOwner', function() return owner end)
  rawset(tt, 'IsOwned', function(self, o) return owner == o end)
  rawset(tt, 'ClearLines', function() nl = 0 layout() end)
  rawset(tt, 'NumLines', function() return nl end)
  rawset(tt, 'SetText', function(self, t, r, g, b, a, wrap) nl = 0 add(tostring(t or ''), nil, { r or 1, g or 0.82, b or 0 }) self:Show() end)
  rawset(tt, 'AddLine', function(self, t, r, g, b, wrap) add(tostring(t or ''), nil, { r or 1, g or 0.82, b or 0 }) end)
  rawset(tt, 'AddDoubleLine', function(self, l, rt, lr, lg, lb, rr, rg, rb) add(tostring(l or ''), tostring(rt or ''), { lr or 1, lg or 0.82, lb or 0 }, { rr or 1, rg or 0.82, rb or 0 }) end)
  rawset(tt, 'SetMinimumWidth', function() end)
  rawset(tt, 'SetPadding', function() end)
  rawset(tt, 'AddTexture', function() end)
  rawset(tt, 'AppendText', function(self, t) local p = lines[nl] if p then p[1]:SetText(p[1]:GetText() .. t) layout() end end)
  for _, k in ipairs({ 'SetHyperlink', 'SetItemByID', 'SetSpellByID', 'SetUnit', 'SetBagItem', 'SetInventoryItem', 'SetAction', 'SetUnitBuff', 'SetUnitDebuff', 'SetUnitAura', 'SetQuestLogItem' }) do
    rawset(tt, k, function(self, v) nl = 0 add(k:gsub('^Set', '') .. ' ' .. tostring(v or ''), nil, { 1, 1, 1 }) add('Item and spell data comes from the live game.', nil, { 0.5, 0.5, 0.5 }) self:Show() end)
  end
  local hide = tt.Hide
  tt:HookScript('OnHide', function() owner = nil nl = 0 end)
end

function WD_after()
  if not ColorMixin then
    ColorMixin = {}
    function ColorMixin:OnLoad(r, g, b, a) self:SetRGBA(r, g, b, a) end
    function ColorMixin:SetRGBA(r, g, b, a) self.r, self.g, self.b, self.a = r, g, b, a end
    function ColorMixin:SetRGB(r, g, b) self:SetRGBA(r, g, b, nil) end
    function ColorMixin:GetRGB() return self.r, self.g, self.b end
    function ColorMixin:GetRGBA() return self.r, self.g, self.b, self.a or 1 end
    function ColorMixin:GenerateHexColor() return string.format('ff%.2x%.2x%.2x', self.r * 255, self.g * 255, self.b * 255) end
    function ColorMixin:WrapTextInColorCode(t) return '|c' .. self:GenerateHexColor() .. t .. '|r' end
    function CreateColor(r, g, b, a) local c = CreateFromMixins(ColorMixin) c:OnLoad(r, g, b, a) return c end
  end
  for k, v in pairs(RAID_CLASS_COLORS) do if not v.GetRGB and CreateColor then local c = CreateColor(v.r, v.g, v.b) c.colorStr = v.colorStr RAID_CLASS_COLORS[k] = c end end
  NORMAL_FONT_COLOR = NORMAL_FONT_COLOR or (CreateColor and CreateColor(1, 0.82, 0))
  HIGHLIGHT_FONT_COLOR = HIGHLIGHT_FONT_COLOR or (CreateColor and CreateColor(1, 1, 1))
  RED_FONT_COLOR = RED_FONT_COLOR or (CreateColor and CreateColor(1, 0.1, 0.1))
  GREEN_FONT_COLOR = GREEN_FONT_COLOR or (CreateColor and CreateColor(0.1, 1, 0.1))
  GRAY_FONT_COLOR = GRAY_FONT_COLOR or (CreateColor and CreateColor(0.5, 0.5, 0.5))
  WHITE_FONT_COLOR = WHITE_FONT_COLOR or HIGHLIGHT_FONT_COLOR
end

function WD_objget(id) return objs[id] end
function WD_global(n) return _G[n] end
function WD_mixin(id, list)
  local o = objs[id]
  for n in list:gmatch('[^,]+') do
    local m = _G[n]
    if type(m) == 'table' then Mixin(o, m) end
  end
end
function WD_kv(id, key, value, kind)
  local o = objs[id]
  local v = value
  if kind == 'number' then v = tonumber(value)
  elseif kind == 'boolean' then v = value == 'true'
  elseif kind == 'global' then v = _G[value] end
  o[key] = v
end
local function compose(a, b) return function(...) a(...) return b(...) end end
function WD_xmlscript(id, h, kind, val, mode, chunk)
  local o = objs[id]
  local f
  if kind == 'src' then
    local c, e = load(val, chunk)
    if not c then wderr(e, '') return end
    f = c()
  elseif kind == 'func' then
    f = _G[val]
    if type(f) ~= 'function' then if chunk ~= 'quiet' then wderr(tostring(val) .. ' is not a function (script ' .. h .. ')', '') end return end
  elseif kind == 'method' then
    if type(o[val]) ~= 'function' then if chunk ~= 'quiet' then wderr('method ' .. tostring(val) .. ' does not exist (script ' .. h .. ')', '') end return end
    f = function(self, ...) return self[val](self, ...) end
  end
  if not f then return end
  if chunk == 'quiet' then local g = f f = function(...) pcall(g, ...) end end
  local prev = scripts[o] and scripts[o][h]
  if prev and mode == 'prepend' then f = compose(f, prev) elseif prev and mode == 'append' then f = compose(prev, f) end
  LUAM.SetScript(o, h, f)
end
C_Texture = stubNS({ GetAtlasInfo = function(n) return WD.atlas(n) end })
setmetatable(_G, { __index = function(t, k) if type(k) == 'string' then local f = WD.font(k) if f then rawset(t, k, f) return f end if k:sub(1, 2) == 'C_' and WD.isNS(k) then local ns = stubNS() rawset(t, k, ns) return ns end end end })
function CreateFont(name) return WD.newFont(name) end
function WD_setglobal(n, o) _G[n] = o end
function WD_fmt(f, ...) return string.format(f, ...) end
function WD_newns() return {} end
function WD_isEvent(e) return WD.isEvent(e) end
function WD_method(k, f) if LUAM[k] == nil then LUAM[k] = f end end

SEARCH = SEARCH or "Search"
function SearchBoxTemplate_OnLoad(self)
	self.searchIcon:SetVertexColor(0.6, 0.6, 0.6);
	self:SetTextInsets(16, 20, 0, 0);
	self.Instructions:SetText(SEARCH);
	self.Instructions:ClearAllPoints();
	self.Instructions:SetPoint("TOPLEFT", self, "TOPLEFT", 16, 0);
	self.Instructions:SetPoint("BOTTOMRIGHT", self, "BOTTOMRIGHT", -20, 0);
end

function SearchBoxTemplate_OnEditFocusLost(self)
	if ( self:GetText() == "" ) then
		self.searchIcon:SetVertexColor(0.6, 0.6, 0.6);
		self.clearButton:Hide();
	end
end

function SearchBoxTemplate_OnEditFocusGained(self)
	self.searchIcon:SetVertexColor(1.0, 1.0, 1.0);
	self.clearButton:Show();
end

function SearchBoxTemplate_OnTextChanged(self)
	if ( not self:HasFocus() and self:GetText() == "" ) then
		self.searchIcon:SetVertexColor(0.6, 0.6, 0.6);
		self.clearButton:Hide();
	else
		self.searchIcon:SetVertexColor(1.0, 1.0, 1.0);
		self.clearButton:Show();
	end
	InputBoxInstructions_OnTextChanged(self);
end

function SearchBoxTemplateClearButton_OnClick(self)
	PlaySound(SOUNDKIT.IG_MAINMENU_OPTION_CHECKBOX_ON);
	local editBox = self:GetParent();
	editBox:SetText("");
	editBox:ClearFocus();
end
function InputBoxInstructions_OnTextChanged(self)
	self.Instructions:SetShown(self:GetText() == "")
end
SOUNDKIT = SOUNDKIT or setmetatable({}, {__index = function() return 0 end})
