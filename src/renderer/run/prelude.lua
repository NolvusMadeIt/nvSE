local wd_debug = debug
local WD = ...
WD_FNS = WD
WD_lazy = WD.lazy
WD_animTpl = WD.animTpl
local call, wdprint, wderr, wdev = WD.call, WD.print, WD.err, WD.ev
local rawget, rawset, type, select, pairs, ipairs, tostring, tonumber = rawget, rawset, type, select, pairs, ipairs, tostring, tonumber

unpack = table.unpack
table.getn = function(t) return #t end
table.setn = function() end
loadstring = function(s, name) return load(s, name) end
math.mod = math.fmod
do local rawget, type, error = rawget, type, error local function inext(t, i) i = i + 1 local v = rawget(t, i) if v ~= nil then return i, v end end _G.ipairs = function(t) if type(t) ~= 'table' then error("bad argument #1 to 'ipairs' (table expected, got " .. (t == nil and 'no value' or type(t)) .. ')', 2) end return inext, t, 0 end end
string.gfind = string.gmatch
math.pow = function(a, b) return a ^ b end
table.maxn = table.maxn or function(t) local m = 0 for k in pairs(t) do if type(k) == 'number' and k > m then m = k end end return m end
table.setn = table.setn or function() end
table.foreach = table.foreach or function(t, f) for k, v in pairs(t) do local r = f(k, v) if r ~= nil then return r end end end
table.foreachi = table.foreachi or function(t, f) for i = 1, #t do local r = f(i, t[i]) if r ~= nil then return r end end end
math.ldexp = math.ldexp or function(m, e) return m * 2 ^ e end
table.count = function(t) if type(t) ~= 'table' then error("bad argument #1 to '?' (Usage: local count = table.count(table))", 0) end local n = 0 for _ in pairs(t) do n = n + 1 end return n end
table.create = table.create or function() return {} end
math.atan2 = math.atan2 or function(y, x) return math.atan(y, x) end
math.isnan = math.isnan or function(x) return x ~= x end
math.isinf = math.isinf or function(x) return x == math.huge or x == -math.huge end
math.isfinite = math.isfinite or function(x) return x == x and x ~= math.huge and x ~= -math.huge end
math.remap = math.remap or function(v, a, b, c, d) return c + (v - a) * (d - c) / (b - a) end
string.concat = string.concat or function(...) local r = {} for i = 1, select('#', ...) do r[i] = tostring((select(i, ...))) end return table.concat(r) end
string.contains = string.contains or function(s, x) return string.find(s, x, 1, true) ~= nil end
string.startswith = string.startswith or function(s, x) return string.sub(s, 1, #x) == x end
string.endswith = string.endswith or function(s, x) return #x == 0 or string.sub(s, -#x) == x end
string.ltrim = string.ltrim or function(s, c) if c then return (string.gsub(s, '^[' .. string.gsub(c, '[%]%^%-%%]', '%%%0') .. ']+', '')) end return (string.gsub(s, '^%s+', '')) end
string.rtrim = string.rtrim or function(s, c) if c then return (string.gsub(s, '[' .. string.gsub(c, '[%]%^%-%%]', '%%%0') .. ']+$', '')) end return (string.gsub(s, '%s+$', '')) end
do
  local FROZEN = setmetatable({}, { __mode = 'k' })
  table.freeze = table.freeze or function(t) FROZEN[t] = true return t end
  table.isfrozen = table.isfrozen or function(t) return FROZEN[t] == true end
end
table.removemulti = table.removemulti or function(t, pos, n) n = n or 1 local len = #t pos = pos or len for i = pos, len do t[i] = t[i + n] end return t end
fastrandom = fastrandom or math.random
CreateSecureDelegate = CreateSecureDelegate or function(f) return function(...) return f(...) end end
newproxy = newproxy or function(m) if m then return setmetatable({}, {}) end return {} end
GetTextureMetatable = GetTextureMetatable or function() return WD_TEXMT end
table.keys = function(t) if type(t) ~= 'table' then error("bad argument #1 to '?' (Usage: local keys = table.keys(table))", 0) end local r = {} for k in pairs(t) do r[#r + 1] = k end return r end
table.values = table.values or function(t) local r = {} for _, v in pairs(t) do r[#r + 1] = v end return r end
table.isempty = table.isempty or function(t) return next(t) == nil end
table.indexof = table.indexof or function(t, v) for i = 1, #t do if t[i] == v then return i end end return nil end
table.contains = function(t, v) if type(t) ~= 'table' then error("bad argument #1 to '?' (Usage: local containsValue = table.contains(table [, value]))", 0) end for _, x in pairs(t) do if x == v then return true end end return false end
table.removevalue = function(t, v) if type(t) ~= 'table' then error("bad argument #1 to '?' (Usage: local removedCount = table.removevalue(table [, value]))", 0) end local n, j = 0, 0 local len = #t for i = 1, len do local x = t[i] if x == v then n = n + 1 else j = j + 1 t[j] = x end end for i = j + 1, len do t[i] = nil end return n end
if WD.projectId() == 1 or WD.projectId() == 18 then table.getcountinfo = function(t) if type(t) ~= 'table' then error("bad argument #1 to '?' (Usage: local numEntries, numPositiveIntegerKeys, maxPositiveIntegerKey = table.getcountinfo(table))", 0) end local total, ints, maxi = 0, 0, 0 for k in pairs(t) do total = total + 1 if math.type(k) == 'integer' and k > 0 then ints = ints + 1 if k > maxi then maxi = k end end end return total, ints, maxi end end
do
  local OK = { number = true, string = true, boolean = true }
  local function sc(n, x, ...) if n == 0 then return end if not OK[type(x)] then x = nil end return x, sc(n - 1, ...) end
  function scrub(...) return sc(select('#', ...), ...) end
end
table.removeunordered = table.removeunordered or function(t, i) local n = #t local v = t[i] t[i] = t[n] t[n] = nil return v end
math.clamp = math.clamp or function(v, lo, hi) if v < lo then return lo elseif v > hi then return hi end return v end
math.saturate = math.saturate or function(v) return math.clamp(v, 0, 1) end
math.lerp = math.lerp or function(a, b, t) return a + (b - a) * t end
math.round = math.round or function(v) return math.floor(v + 0.5) end
math.sign = math.sign or function(v) return v > 0 and 1 or v < 0 and -1 or 0 end
math.normalize = math.normalize or function(v, lo, hi) if hi == lo then return 0 end return (v - lo) / (hi - lo) end
math.wrap = math.wrap or function(v, lo, hi) local r = hi - lo if r == 0 then return lo end return lo + (v - lo) % r end
string.rtgsub = string.rtgsub or string.gsub
NUM_BAG_SLOTS, NUM_REAGENTBAG_SLOTS, NUM_CHARACTERBANK_SLOTS, NUM_ACCOUNTBANK_SLOTS = 4, 1, 6, 5
C_ColorOverrides = C_ColorOverrides or {}
C_ColorOverrides.GetColorForQuality = function(q)
  local names = { [0] = 'ITEM_POOR_COLOR', 'ITEM_STANDARD_COLOR', 'ITEM_GOOD_COLOR', 'ITEM_SUPERIOR_COLOR', 'ITEM_EPIC_COLOR', 'ITEM_LEGENDARY_COLOR', 'ITEM_ARTIFACT_COLOR', 'HEIRLOOM_BLUE_COLOR', 'ITEM_WOW_TOKEN_COLOR' }
  local c = names[q] and _G[names[q]]
  if not c and C_UIColor and C_UIColor.GetColors then for _, e in ipairs(C_UIColor.GetColors() or {}) do if e.baseTag == names[q] then c = e.color break end end end
  if c and c.r then return CreateColor and CreateColor(c.r, c.g, c.b, c.a or 1) or c end
  return CreateColor and CreateColor(1, 1, 1, 1) or { r = 1, g = 1, b = 1, a = 1 }
end
math.frexp = math.frexp or function(x) if x == 0 then return 0, 0 end local e = math.floor(math.log(math.abs(x), 2)) + 1 return x / 2 ^ e, e end
math.cosh = math.cosh or function(x) return (math.exp(x) + math.exp(-x)) / 2 end
math.sinh = math.sinh or function(x) return (math.exp(x) - math.exp(-x)) / 2 end
math.tanh = math.tanh or function(x) return math.sinh(x) / math.cosh(x) end
math.log10 = math.log10 or function(x) return math.log(x, 10) end
string.gfind = string.gfind or string.gmatch
local _G = _G
local wd_getinfo = wd_debug.getinfo
do
  local dbg = wd_debug
  local getinfo, getupvalue, upvaluejoin = dbg.getinfo, dbg.getupvalue, dbg.upvaluejoin
  local function envIndex(fn)
    local i = 1
    while true do
      local n = getupvalue(fn, i)
      if n == nil then return nil end
      if n == '_ENV' then return i end
      i = i + 1
    end
  end
  local function target(f, lvl)
    if type(f) == 'function' then return f end
    f = f == nil and 1 or f
    if type(f) ~= 'number' or f < 0 then error("bad argument #1 to 'setfenv' (invalid level)", lvl + 1) end
    if f == 0 then return nil end
    local info = getinfo(f + lvl, 'f')
    if not info then error("bad argument #1 (invalid level)", lvl + 1) end
    return info.func
  end
  getfenv = function(f)
    local fn = target(f, 2)
    if not fn then return _G end
    local i = envIndex(fn)
    if not i then return _G end
    local _, v = getupvalue(fn, i)
    return v
  end
  setfenv = function(f, t)
    if type(t) ~= 'table' then error("bad argument #2 to 'setfenv' (table expected)", 2) end
    local fn = target(f, 2)
    if not fn then return end
    local i = envIndex(fn)
    if i then
      local h
      do local _ENV = t h = function() return _ENV end end
      upvaluejoin(fn, i, h, 1)
    end
    return fn
  end
end
local ifmt = string.format
local NUMCONV = { d = 1, i = 1, u = 1, c = 1, x = 1, X = 1, o = 1, e = 2, E = 2, f = 2, F = 2, g = 2, G = 2, a = 2, A = 2 }
string.format = function(f, ...)
  if type(f) == 'number' then f = tostring(f) end
  if type(f) ~= 'string' then return ifmt(f, ...) end
  if not f:find('%', 1, true) then return f end
  local n = select('#', ...)
  local a = { ... }
  local out, pos, seq, len = {}, 1, 0, #f
  while pos <= len do
    local p = f:find('%', pos, true)
    if not p then out[#out + 1] = f:sub(pos) break end
    if p > pos then out[#out + 1] = f:sub(pos, p - 1) end
    if f:sub(p + 1, p + 1) == '%' then out[#out + 1] = '%' pos = p + 2
    else
      local q = p + 1
      local idx
      local digs = f:match('^(%d+)%$', q)
      if digs then
        if #digs > 2 then error('invalid format (width or precision too long)', 0) end
        idx = tonumber(digs) q = q + #digs + 1
      end
      local flags = f:match('^[-+ #0]*', q) q = q + #flags
      local width = f:match('^%d*', q) q = q + #width
      local prec = f:match('^%.%d*', q) or '' q = q + #prec
      if #width > 2 or #prec > 3 then error('invalid format (width or precision too long)', 0) end
      local conv = f:sub(q, q)
      if conv == '' then error("invalid conversion '" .. f:sub(p) .. "' to 'format'", 0) end
      if not idx then seq = seq + 1 idx = seq end
      local v = a[idx]
      local spec = '%' .. flags .. width .. prec
      if NUMCONV[conv] then
        if type(v) == 'string' then v = tonumber(v) or v end
        if v == nil then v = 0 end
        if type(v) ~= 'number' then error("bad argument #" .. (idx + 1) .. " to '?' (number expected, got " .. type(v) .. ')', 0) end
        if NUMCONV[conv] == 1 then
          if v ~= v or v == math.huge or v == -math.huge then v = 0 end
          if math.type(v) == 'float' then v = v >= 0 and math.floor(v) or math.ceil(v) end
          out[#out + 1] = ifmt(spec .. (conv == 'u' and 'd' or conv), v)
        elseif v ~= v or v == math.huge or v == -math.huge then
          local w = v ~= v and 'nan' or (v > 0 and 'inf' or '-inf')
          if conv ~= 'F' and conv:upper() == conv then w = w:upper() end
          if v == math.huge and flags:find('+', 1, true) then w = '+' .. w end
          out[#out + 1] = ifmt('%' .. (flags:find('-', 1, true) and '-' or '') .. width .. 's', w)
        else
          out[#out + 1] = ifmt(spec .. (conv == 'F' and 'f' or conv), v)
        end
      elseif conv == 's' then
        if idx > n then error("bad argument #" .. (idx + 1) .. " to '?' (string expected, got no value)", 0) end
        if v == nil then error("bad argument #" .. (idx + 1) .. " to '?' (string expected, got nil)", 0) end
        out[#out + 1] = ifmt(spec .. 's', v)
      else
        out[#out + 1] = ifmt(spec .. conv, v)
      end
      pos = q + 1
    end
  end
  return table.concat(out)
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
function debugstack(th, start, c1, c2)
  if type(th) ~= 'thread' then th, start, c1, c2 = nil, th, start, c1 end
  start, c1, c2 = start or 1, c1 or 12, c2 or 10
  local out, lvl, n = {}, start + 1, 0
  while true do
    local info = th and wd_debug.getinfo(th, lvl - 1, 'Sln') or (not th and wd_debug.getinfo(lvl, 'Sln'))
    if not info then break end
    n = n + 1
    if n <= c1 then
      local src = info.source or ''
      local path
      if src:sub(1, 1) == '@' then
        local rel = src:sub(2):gsub('\\', '/')
        local dir = WD.chunkdir(src:sub(2))
        if dir and not rel:lower():find('^interface/') then
          if rel:lower():sub(1, #dir + 1) == dir:lower() .. '/' then path = 'Interface/AddOns/' .. rel else path = 'Interface/AddOns/' .. dir .. '/' .. rel end
        else path = rel end
      else path = '[string "' .. src .. '"]' end
      local what = info.what == 'main' and 'in main chunk' or info.what == 'C' and 'in function <[C]>' or (info.name and ("in function '" .. info.name .. "'") or ('in function <' .. path .. ':' .. (info.linedefined or 0) .. '>'))
      out[#out + 1] = (info.what == 'C' and '[C]: ?' or (path .. ':' .. (info.currentline or 0) .. ': ')) .. (info.what == 'C' and '' or what)
    end
    lvl = lvl + 1
    if lvl > 200 then break end
  end
  if #out > c1 then for i = #out, c1 + 1, -1 do out[i] = nil end end
  return table.concat(out, '\n') .. '\n'
end
do
  local defh = function(e) wderr(tostring(e), wd_debug.traceback('', 2)) end
  local curh = defh
  function geterrorhandler() return curh end
  function seterrorhandler(f) if type(f) ~= 'function' then error('Usage: seterrorhandler(errfunc)', 0) end curh = f end
  local function fix(e, o)
    if type(e) ~= 'string' then return 'UNKNOWN ERROR' end
    e = e:gsub("attempt to (%a[%a ]-) a (%a+) value %((%a+) '([^']*)'%)", "attempt to %1 %3 '%4' (a %2 value)")
    if e:find('[string "*:', 1, true) then
      local n = type(o) == 'table' and ((o.GetName and o:GetName()) or (o.GetObjectType and o:GetObjectType())) or nil
      if n then e = e:gsub('%[string "%*:', function() return '[string "' .. n .. ':' end, 1) end
    end
    return e
  end
  local function sc(f, ...)
    if type(f) == 'string' then f = _G[f] end
    local o = ...
    local r = table.pack(xpcall(f, function(e) curh(fix(e, o)) end, ...))
    if r[1] then return table.unpack(r, 2, r.n) end
  end
  securecall = sc
  securecallfunction = sc
  function secureexecuterange(t, f, ...)
    local n = #t
    for i = 1, n do sc(f, i, t[i], ...) end
    for k, v in pairs(t) do if not (math.type(k) == 'integer' and k >= 1 and k <= n) then sc(f, k, v, ...) end end
  end
end
function issecure() return false end
function GetCurrentEnvironment() return _G end
C_UIColor = C_UIColor or { GetColors = function() return {} end }
do
  local function by(v) v = math.floor((v or 1) * 255 + 0.5) if v < 0 then v = 0 elseif v > 255 then v = 255 end return v end
  local function code(c) local r, g, b, a if c.GetRGBA then r, g, b, a = c:GetRGBA() else r, g, b, a = c.r, c.g, c.b, c.a end return ('%.2x%.2x%.2x%.2x'):format(by(a or 1), by(r), by(g), by(b)) end
  C_ColorUtil = C_ColorUtil or {}
  C_ColorUtil.GenerateTextColorCode = function(c) return code(c) end
  C_ColorUtil.WrapTextInColor = function(text, c) return '|c' .. code(c) .. tostring(text) .. '|r' end
  C_ColorUtil.WrapTextInColorCode = function(text, hex) return '|c' .. tostring(hex) .. tostring(text) .. '|r' end
  C_ColorUtil.ConvertHSVToRGB = C_ColorUtil.ConvertHSVToRGB or function(h, s, v) local i = math.floor(h / 60) % 6 local f = h / 60 - math.floor(h / 60) local p, q, t = v * (1 - s), v * (1 - f * s), v * (1 - (1 - f) * s) local m = { { v, t, p }, { q, v, p }, { p, v, t }, { p, q, v }, { t, p, v }, { v, p, q } } local c = m[i + 1] return c[1], c[2], c[3] end
end
function SetCurrentEnvironment() end
function issecurevariable(t, k) if k == nil then k, t = t, _G end if type(t) ~= "table" or rawget(t, k) == nil then return true, nil end return false, nil end
function InCombatLockdown() return false end
function hooksecurefunc(a, b, c)
  local t, name, fn = _G, a, b
  if type(a) == 'table' then t, name, fn = a, b, c end
  local orig = t[name]
  if type(t) ~= 'table' or name == nil then error("hooksecurefunc(): " .. tostring(name) .. " is not a function", 2) end
  if type(orig) ~= 'function' then orig = function() end end
  rawset(t, name, function(...) local r = table.pack(orig(...)) fn(...) return table.unpack(r, 1, r.n) end)
end
function forceinsecure() end
function Mixin(o, ...) for i = 1, select('#', ...) do local m = select(i, ...) if m then for k, v in pairs(m) do o[k] = v end end end return o end
function CreateFromMixins(...) return Mixin({}, ...) end
function CreateAndInitFromMixin(m, ...) local o = CreateFromMixins(m) o:Init(...) return o end
local function noop() end
nop = noop

local LOOBJ = {}
local function retvals(spec)
  if not spec or spec == '' or spec:sub(1, 1) == '?' then return end
  local out, n = {}, 0
  for part in spec:gmatch('[^,]+') do
    n = n + 1
    if part == 'n' then out[n] = 0 elseif part == 'b' then out[n] = false elseif part == 's' then out[n] = '' elseif part == 't' then out[n] = {}
    elseif part:sub(1, 2) == 'o:' then local lt = part:sub(3) out[n] = setmetatable({}, LOOBJ[lt] or (function() local m = { __index = function(_, k) local r = WD.loret(lt, k) if r == nil then return nil end return function() return retvals(r) end end } LOOBJ[lt] = m return m end)()) end
  end
  return table.unpack(out, 1, n)
end
WD_retvals = retvals
function WD_apistub(key) local rs = WD.apiret(key) if rs then return function() return retvals(rs) end end end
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
  local methods = {}
  m = { __index = methods, __otype = otype }
  local VALID = WD.valid
  setmetatable(methods, { __index = function(_, k)
    if type(k) == 'string' and not VALID(otype, k) then return nil end
    local f = LUAM[k]
    if f then return f end
    f = cache[k]
    if f then return f end
    if type(k) ~= 'string' then return nil end
    local how = KNOWN(otype, k)
    local wi = how ~= 1 and WD_WIMPL and WD_WIMPL[otype] and WD_WIMPL[otype][k]
    if wi then cache[k] = wi return wi end
    if how == 1 then
      f = function(self, ...) return call(rawget(self, 0), k, ...) end
    elseif how == 2 then
      local rs = WD.uiret(otype, k)
      f = function(self) if not warned[k] then warned[k] = true WD.warn(otype .. ':' .. k .. '() is not simulated in Run mode; it does nothing here.') end return retvals(rs) end
    else return nil end
    cache[k] = f
    return f
  end })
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
  if otype == 'GameTooltip' and WD_tooltip and name ~= 'GameTooltip' then pcall(WD_tooltip, o) end
  return o
end

local function safe(f, ...) return xpcall(f, function(e) wderr(tostring(e), wd_debug.traceback('', 2)) return e end, ...) end
WD_safe = safe

local intr = setmetatable({}, { __mode = 'k' })
local function runScript(o, h, ...)
  local ih = intr[o] and intr[o][h]
  if ih and ih[0] then safe(ih[0], o, ...) end
  local s = scripts[o]
  local f = s and s[h]
  if f then safe(f, o, ...) end
  local hk = hooks[o] and hooks[o][h]
  if hk then for _, g in ipairs(hk) do safe(g, o, ...) end end
  if ih and ih[2] then safe(ih[2], o, ...) end
end
function WD_fire(id, h, ...) local o = objs[id] if o then runScript(o, h, ...) end end
function WD_has(id, h) local o = objs[id] return o and ((scripts[o] and scripts[o][h]) or (hooks[o] and hooks[o][h]) or (intr[o] and intr[o][h])) and true or false end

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
function LUAM.GetAttribute(self, ...)
  local n, p, k, sfx = select('#', ...), ...
  local key
  if n < 3 or k == nil then key = p else
    if type(p) ~= 'string' and p ~= nil or type(sfx) ~= 'string' and sfx ~= nil then error('Arguments: ("name")', 0) end
    key = (p or '') .. tostring(k) .. (sfx or '')
  end
  if key == nil then error('Arguments: ("name")', 0) end
  local a = ATTR[self] return a and a[key]
end
local PKEY = setmetatable({}, { __mode = 'k' })
function LUAM.GetParentKey(self)
  local p = self:GetParent()
  if not p then return nil end
  local k = PKEY[self]
  if k ~= nil and p[k] == self then return k end
  PKEY[self] = nil
  for kk, v in pairs(p) do if v == self and type(kk) == 'string' then PKEY[self] = kk return kk end end
  return nil
end
function LUAM.SetParentKey(self, k, clear)
  local p = self:GetParent()
  if not p then return end
  local old = LUAM.GetParentKey(self)
  p[k] = self
  if clear and old ~= nil and old ~= k then p[old] = nil end
  PKEY[self] = (clear or old == nil) and k or old
end
function LUAM.SetAttributeNoHandler(self, k, v) local a = ATTR[self] if not a then a = {} ATTR[self] = a end a[k] = v end
function LUAM.HasScript(self, h) return true end
function LUAM.HookScript(self, h, f)
  if not (scripts[self] and scripts[self][h]) then LUAM.SetScript(self, h, f) return true end
  hooks[self] = hooks[self] or {}
  hooks[self][h] = hooks[self][h] or {}
  table.insert(hooks[self][h], f)
  local prev = scripts[self][h]
  scripts[self][h] = function(...) return prev(...) end
  return true
end
function LUAM.RegisterEvent(self, ev) evreg[ev] = evreg[ev] or {} if not evreg[ev][self] then evreg[ev][self] = true wdev(ev, 1) end return true end
LUAM.RegisterUnitEvent = function(self, ev) return LUAM.RegisterEvent(self, ev) end
local evcb, evcbg = {}, {}
local FUNT = setmetatable({}, { __mode = 'k' })
local FTMT = { __metatable = false, __index = { Cancel = function(self) FUNT[self].cancelled = true end, IsCancelled = function(self) return FUNT[self].cancelled == true end, Invoke = function(self, ...) local d = FUNT[self] if d and not d.cancelled then d.fn(...) end end } }
local function cbAdd(list, cb)
  if FUNT[cb] then for i = 1, #list do if list[i] == cb then return end end end
  list[#list + 1] = cb
end
local function cbDel(list, cb)
  for i = 1, #list do if list[i] == cb then list[i] = list[#list] list[#list] = nil return true end end
end
local function cbValid(cb) return type(cb) == 'function' or FUNT[cb] ~= nil end
function LUAM.UnregisterEvent(self, ev)
  local had = evcb[ev] and evcb[ev][self]
  if had then evcb[ev][self] = nil wdev(ev, -1) end
  if evreg[ev] and evreg[ev][self] then evreg[ev][self] = nil wdev(ev, -1) return true end
  return had and true or nil
end
function LUAM.UnregisterAllEvents(self)
  for ev, t in pairs(evcb) do if t[self] then t[self] = nil wdev(ev, -1) end end
  for ev, t in pairs(evreg) do if t[self] then t[self] = nil wdev(ev, -1) end end
end
function LUAM.RegisterEventCallback(self, ev, cb)
  if type(ev) ~= 'string' or not cbValid(cb) then error('Usage: self:RegisterEventCallback(event, callback)', 2) end
  if not WD_isCbEvent(ev) then error(self:GetObjectType() .. ':RegisterEventCallback(): Attempt to register unknown event "' .. ev .. '"', 0) end
  evcb[ev] = evcb[ev] or {}
  local l = evcb[ev][self]
  if not l then l = {} evcb[ev][self] = l wdev(ev, 1) end
  cbAdd(l, cb)
  return true
end
function RegisterEventCallback(ev, cb)
  if type(ev) ~= 'string' or not cbValid(cb) then error('Usage: RegisterEventCallback(event, callback)', 2) end
  if not WD_isCbEvent(ev) then error('RegisterEventCallback Attempt to register unknown event "' .. ev .. '"', 0) end
  local l = evcbg[ev]
  if not l then l = {} evcbg[ev] = l wdev(ev, 1) end
  cbAdd(l, cb)
  return true
end
function UnregisterEventCallback(ev, cb)
  if not WD_isCbEvent(ev) then error('UnregisterEventCallback Attempt to register unknown event "' .. tostring(ev) .. '"', 0) end
  local l = evcbg[ev]
  if l and cbDel(l, cb) and #l == 0 then evcbg[ev] = nil wdev(ev, -1) end
  return true
end
C_FunctionContainers = C_FunctionContainers or {}
C_FunctionContainers.CreateCallback = function(fn)
  if type(fn) ~= 'function' or wd_debug.getinfo(fn, 'S').what == 'C' then error('Usage: C_FunctionContainers.CreateCallback(func)', 2) end
  local c = setmetatable({}, FTMT)
  FUNT[c] = { fn = fn }
  return c
end
C_DateAndTime = C_DateAndTime or {}
do
  local function dfc(y, m, d)
    y = m <= 2 and y - 1 or y
    local era = (y >= 0 and y or y - 399) // 400
    local yoe = y - era * 400
    local doy = (153 * (m + (m > 2 and -3 or 9)) + 2) // 5 + d - 1
    local doe = yoe * 365 + yoe // 4 - yoe // 100 + doy
    return era * 146097 + doe - 719468
  end
  local function cfd(z)
    z = z + 719468
    local era = (z >= 0 and z or z - 146096) // 146097
    local doe = z - era * 146097
    local yoe = (doe - doe // 1460 + doe // 36524 - doe // 146096) // 365
    local y = yoe + era * 400
    local doy = doe - (365 * yoe + yoe // 4 - yoe // 100)
    local mp = (5 * doy + 2) // 153
    local d = doy - (153 * mp + 2) // 5 + 1
    local m = mp < 10 and mp + 3 or mp - 9
    return m <= 2 and y + 1 or y, m, d
  end
  local function toMin(t) return dfc(t.year or 1970, t.month or 1, t.monthDay or 1) * 1440 + (t.hour or 0) * 60 + (t.minute or 0) end
  local function fromMin(mins, src)
    local days = mins // 1440
    local r = mins - days * 1440
    local y, m, d = cfd(days)
    return { year = y, month = m, monthDay = d, hour = r // 60, minute = r % 60, weekday = (days + 4) % 7 + 1, day = src and src.day }
  end
  C_DateAndTime.AdjustTimeByDays = function(t, n) return fromMin(toMin(t) + math.floor(n or 0) * 1440, t) end
  C_DateAndTime.AdjustTimeByMinutes = function(t, n) return fromMin(toMin(t) + math.floor(n or 0), t) end
  C_DateAndTime.CompareCalendarTime = function(a, b) local x, y = toMin(a), toMin(b) return x < y and 1 or x > y and -1 or 0 end
end
C_ClassTalents = C_ClassTalents or {}
C_ClassTalents.SwitchToLoadoutByIndex = function(i) WD_event('CLASS_TALENTS_SWITCH_TO_LOADOUT_BY_INDEX', i) end
local function cbCall(cb, ...)
  local ft = FUNT[cb]
  if ft then if ft.cancelled then return end cb = ft.fn end
  safe(cb, ...)
end
function LUAM.IsEventRegistered(self, ev) return evreg[ev] and evreg[ev][self] and true or false end
function LUAM.RegisterAllEvents() end
local OTALIAS = { TextureCoordTranslation = 'Animation' }
function LUAM.GetObjectType(self) local t = getmetatable(self).__otype return OTALIAS[t] or t end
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
  local g = evcbg[ev]
  local n = 0
  if g then local copy = { unpack(g) } for _, cb in ipairs(copy) do cbCall(cb, nil, ...) end n = n + #copy end
  local fc = evcb[ev]
  if fc then
    local owners = {}
    for o in pairs(fc) do owners[#owners + 1] = o end
    for _, o in ipairs(owners) do local l = fc[o] if l then for _, cb in ipairs({ unpack(l) }) do cbCall(cb, o, ...) end end end
    n = n + #owners
  end
  local t = evreg[ev]
  if not t then return n end
  local list = {}
  for o in pairs(t) do list[#list + 1] = o end
  for _, o in ipairs(list) do if t[o] then runScript(o, 'OnEvent', ev, ...) end end
  return n + #list
end

-- timers and OnUpdate
local timers = {}
local function addTimer(d, f, iters, handle)
  local t = { at = WD.now() + math.max(0, d or 0), f = f, d = d, iters = iters, h = handle }
  timers[#timers + 1] = t
  return t
end
local function tfn(f, name)
  if FUNT[f] then local c = f return function(...) return c:Invoke(...) end end
  if type(f) ~= 'function' then error('Usage: C_Timer.' .. name .. '(seconds, callback)', 3) end
  return f
end
local function tdur(d, name)
  if type(d) ~= 'number' or d < 0 or d * 1000 > 4294967295 then error('Usage: C_Timer.' .. name .. '(seconds, callback)', 3) end
  return d
end
local function thandle(d, f, n, name)
  d = tdur(d, name)
  local h = setmetatable({}, FTMT)
  FUNT[h] = { fn = tfn(f, name) }
  addTimer(d, FUNT[h].fn, n, h)
  return h
end
C_Timer = {
  After = function(d, f) d = tdur(d, 'After') addTimer(d, tfn(f, 'After'), 1) end,
  NewTimer = function(d, f) return thandle(d, f, 1, 'NewTimer') end,
  NewTicker = function(d, f, n) return thandle(d, f, n or -1, 'NewTicker') end,
}
local updaters = {}
function WD_updater(id, on) local o = objs[id] if o then updaters[o] = on or nil end end
function WD_tick(elapsed)
  local now = WD.now()
  local due = {}
  for i = #timers, 1, -1 do
    local t = timers[i]
    if t.h and FUNT[t.h] and FUNT[t.h].cancelled then table.remove(timers, i)
    elseif t.at <= now then due[#due + 1] = t end
  end
  for _, t in ipairs(due) do
    safe(t.f, t.h)
    if t.iters > 0 then t.iters = t.iters - 1 end
    if t.iters == 0 or (t.h and FUNT[t.h] and FUNT[t.h].cancelled) then for i, x in ipairs(timers) do if x == t then table.remove(timers, i) break end end
    else t.at = now + math.max(0.001, t.d) end
  end
  local list = {}
  for o in pairs(updaters) do list[#list + 1] = o end
  for _, o in ipairs(list) do if call(rawget(o, 0), 'IsVisible') then runScript(o, 'OnUpdate', elapsed) end end
end

-- chat and slash commands
local function chatAdd(msg, r, g, b) wdprint(tostring(msg)) end
-- any field of the engine's chat window is a do-nothing object that can be called or indexed further (chatFrame.ResizeButton:SetShown(...))
local chatNull
chatNull = setmetatable({}, { __call = function() end, __index = function() return chatNull end, __newindex = function() end })
local ChatMT = { __index = function(t, k) return chatNull end }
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
-- where the addon asked for this frame: the first caller in the addon's own files, else the first Lua caller
function WD_callsite()
  local first_f, first_l
  for lvl = 3, 40 do
    local info = wd_getinfo(lvl, 'Sl')
    if not info then break end
    local src = info.source
    if info.what ~= 'C' and type(src) == 'string' and src:sub(1, 1) == '@' then
      local f = src:sub(2)
      if not first_f then first_f, first_l = f, info.currentline end
      if WD.ownFile(f) then return f, info.currentline end
    end
  end
  return first_f, first_l
end
function CreateFrame(ftype, name, parent, template, id)
  if type(name) == 'number' then name = tostring(name) elseif type(name) ~= 'string' then name = nil end
  if parent ~= nil and (type(parent) ~= 'table' or rawget(parent, 0) == nil) then
    if type(parent) == 'string' and _G[parent] then parent = _G[parent] else error('CreateFrame: Couldn\'t find parent frame "' .. tostring(parent) .. '"', 2) end
  end
  local okType = WD.frameType(ftype)
  if not okType then error('CreateFrame(): Unknown frame type \'' .. tostring(ftype) .. '\'', 0) end
  local sf, sl = WD_callsite()
  local rid = WD.create(ftype, name, parent and rawget(parent, 0) or nil, template, sf, sl)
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
function UnitName(u) if isPlayer(u) then if WD.projectId() == 18 then return WD.player('name'), WD.player('surname') or '' end return WD.player('name'), nil end return nil end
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
local stubName = setmetatable({}, { __mode = 'k' })
local function nsName(t) local n = stubName[t] if n == nil then n = false for k, v in next, _G do if v == t then n = k break end end stubName[t] = n end return n end
local function stubNS(fields) return setmetatable(fields or {}, { __index = function(t, k)
  local n = type(k) == 'string' and nsName(t)
  if n and WD.lazy(n .. '.' .. k) then
    local real = rawget(_G, n)
    if real ~= t and type(real) == 'table' then rawset(_G, n, t) for rk, rv in pairs(real) do rawset(t, rk, rv) end end
    local v = rawget(t, k) if v ~= nil then return v end
  end
  local rs = n and WD.apiret(n .. '.' .. k)
  if rs then return function() return retvals(rs) end end
  return function() end end }) end
WD_LOD_LOADED = setmetatable({}, { __index = function(t, k) return WD.lodDep(k) or nil end })
local function wdMarkLoD(a) if type(a) == 'string' and a:lower():find('^blizzard_') then rawset(WD_LOD_LOADED, a:lower(), true) end end
C_AddOns = {
  GetAddOnMetadata = function(a, k) return WD.meta(a, k) end,
  IsAddOnLoaded = function(a) wdMarkLoD(a) return WD.isLoaded(a) end,
  LoadAddOn = function(a) wdMarkLoD(a) return WD.isLoaded(a), nil end,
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
UIParentLoadAddOn = UIParentLoadAddOn or function(a) return (C_AddOns.LoadAddOn(a)) end
GetNumAddOns = C_AddOns.GetNumAddOns
GetAddOnInfo = C_AddOns.GetAddOnInfo
C_ChatInfo = stubNS({ RegisterAddonMessagePrefix = function() return true end, SendAddonMessage = function() return 0 end, IsAddonMessagePrefixRegistered = function() return true end })
RegisterAddonMessagePrefix = C_ChatInfo.RegisterAddonMessagePrefix
SendAddonMessage = C_ChatInfo.SendAddonMessage
function SendChatMessage(msg, chan) wdprint('[' .. tostring(chan or 'SAY') .. '] ' .. tostring(msg)) end
do
  local MAPS = { [84] = { 'Stormwind City', 3, 13 }, [13] = { 'Eastern Kingdoms', 2, 947 }, [947] = { 'Azeroth', 1, 946 }, [946] = { 'Cosmic', 0, 0 } }
  C_Map = stubNS({
    GetBestMapForUnit = function() return 84 end,
    GetPlayerMapPosition = function() return nil end,
    GetMapInfo = function(id) local m = MAPS[id] if not m then return nil end return { mapID = id, name = m[1], mapType = m[2], parentMapID = m[3] } end,
    MapHasArt = function(id) return MAPS[id] ~= nil and id ~= 946 end,
    GetFallbackWorldMapID = function() return 947 end,
  })
end
C_Item = stubNS()
C_Spell = stubNS()
C_Container = stubNS({ GetContainerNumSlots = function() return 0 end })
C_QuestLog = stubNS({ GetNumQuestLogEntries = function() return 0, 0 end })
do
  local W = WD
  local spack, sunpack, schar, sbyte, floor = string.pack, string.unpack, string.char, string.byte, math.floor
  local function cbor_enc(v, out)
    local t = type(v)
    local function head(major, n)
      if n < 24 then out[#out + 1] = schar(major * 32 + n)
      elseif n < 256 then out[#out + 1] = schar(major * 32 + 24, n)
      elseif n < 65536 then out[#out + 1] = schar(major * 32 + 25) .. spack('>I2', n)
      elseif n < 4294967296 then out[#out + 1] = schar(major * 32 + 26) .. spack('>I4', n)
      else out[#out + 1] = schar(major * 32 + 27) .. spack('>I8', n) end
    end
    if v == nil then out[#out + 1] = schar(0xf6)
    elseif t == 'boolean' then out[#out + 1] = schar(v and 0xf5 or 0xf4)
    elseif t == 'number' then
      if math.type(v) == 'integer' or (v == floor(v) and v > -2^53 and v < 2^53) then
        v = math.tointeger(v) or v
        if math.type(v) == 'integer' then if v >= 0 then head(0, v) else head(1, -1 - v) end
        else out[#out + 1] = schar(0xfb) .. spack('>d', v) end
      else out[#out + 1] = schar(0xfb) .. spack('>d', v) end
    elseif t == 'string' then head(3, #v) out[#out + 1] = v
    elseif t == 'table' then
      local n = #v local cnt = 0 for _ in pairs(v) do cnt = cnt + 1 end
      if n > 0 and cnt == n then head(4, n) for i = 1, n do cbor_enc(v[i], out) end
      else head(5, cnt) for k, x in pairs(v) do cbor_enc(k, out) cbor_enc(x, out) end end
    else out[#out + 1] = schar(0xf7) end
  end
  local function cbor_dec(s, pos)
    local b = sbyte(s, pos) pos = pos + 1
    local major, info = b >> 5, b & 31
    local n
    if info < 24 then n = info
    elseif info == 24 then n = sbyte(s, pos) pos = pos + 1
    elseif info == 25 then n, pos = sunpack('>I2', s, pos)
    elseif info == 26 then if major == 7 then local f f, pos = sunpack('>f', s, pos) return f, pos end n, pos = sunpack('>I4', s, pos)
    elseif info == 27 then if major == 7 then local f f, pos = sunpack('>d', s, pos) return f, pos end n, pos = sunpack('>i8', s, pos)
    elseif info == 31 then n = -1 end
    if major == 0 then return n, pos
    elseif major == 1 then return -1 - n, pos
    elseif major == 2 or major == 3 then
      if n == -1 then local parts = {} while sbyte(s, pos) ~= 0xff do local p p, pos = cbor_dec(s, pos) parts[#parts + 1] = p end return table.concat(parts), pos + 1 end
      return s:sub(pos, pos + n - 1), pos + n
    elseif major == 4 then
      local r = {}
      if n == -1 then local i = 1 while sbyte(s, pos) ~= 0xff do r[i], pos = cbor_dec(s, pos) i = i + 1 end return r, pos + 1 end
      for i = 1, n do r[i], pos = cbor_dec(s, pos) end return r, pos
    elseif major == 5 then
      local r = {}
      if n == -1 then while sbyte(s, pos) ~= 0xff do local k k, pos = cbor_dec(s, pos) local x x, pos = cbor_dec(s, pos) if k ~= nil then r[k] = x end end return r, pos + 1 end
      for _ = 1, n do local k k, pos = cbor_dec(s, pos) local x x, pos = cbor_dec(s, pos) if k ~= nil then r[k] = x end end return r, pos
    elseif major == 6 then return cbor_dec(s, pos)
    else
      if info == 20 then return false, pos elseif info == 21 then return true, pos end
      if info == 25 then return 0, pos end
      return nil, pos
    end
  end
  local function jenc(v, out)
    local t = type(v)
    if v == nil then out[#out + 1] = 'null'
    elseif t == 'boolean' then out[#out + 1] = tostring(v)
    elseif t == 'number' then out[#out + 1] = (v ~= v or v == math.huge or v == -math.huge) and 'null' or (math.type(v) == 'integer' and tostring(v) or string.format('%.17g', v))
    elseif t == 'string' then out[#out + 1] = '"' .. v:gsub('[%c"\\]', function(c) local m = { ['"'] = '\\"', ['\\'] = '\\\\', ['\n'] = '\\n', ['\r'] = '\\r', ['\t'] = '\\t' } return m[c] or string.format('\\u%04x', sbyte(c)) end) .. '"'
    elseif t == 'table' then
      local n = #v local cnt = 0 for _ in pairs(v) do cnt = cnt + 1 end
      if cnt == n and (n > 0 or next(v) == nil) then out[#out + 1] = '[' for i = 1, n do if i > 1 then out[#out + 1] = ',' end jenc(v[i], out) end out[#out + 1] = ']'
      else out[#out + 1] = '{' local first = true for k, x in pairs(v) do if not first then out[#out + 1] = ',' end first = false jenc(tostring(k), out) out[#out + 1] = ':' jenc(x, out) end out[#out + 1] = '}' end
    else out[#out + 1] = 'null' end
  end
  local function jdec(s, i)
    i = s:find('%S', i) or #s + 1
    local c = s:sub(i, i)
    if c == '{' then local r = {} i = s:find('%S', i + 1) if s:sub(i, i) == '}' then return r, i + 1 end
      while true do local k k, i = jdec(s, i) i = s:find(':', i, true) + 1 local v v, i = jdec(s, i) r[k] = v i = s:find('%S', i) local d = s:sub(i, i) i = i + 1 if d == '}' then return r, i end end
    elseif c == '[' then local r = {} i = s:find('%S', i + 1) if s:sub(i, i) == ']' then return r, i + 1 end
      while true do local v v, i = jdec(s, i) r[#r + 1] = v i = s:find('%S', i) local d = s:sub(i, i) i = i + 1 if d == ']' then return r, i end end
    elseif c == '"' then local parts = {} local j = i + 1
      while true do local ch = s:sub(j, j) if ch == '"' then break end
        if ch == '\\' then local e = s:sub(j + 1, j + 1) if e == 'u' then local cp = tonumber(s:sub(j + 2, j + 5), 16) parts[#parts + 1] = utf8.char(cp) j = j + 6 else parts[#parts + 1] = ({ n = '\n', r = '\r', t = '\t', b = '\b', f = '\f' })[e] or e j = j + 2 end
        else parts[#parts + 1] = ch j = j + 1 end end
      return table.concat(parts), j + 1
    elseif s:sub(i, i + 3) == 'true' then return true, i + 4
    elseif s:sub(i, i + 4) == 'false' then return false, i + 5
    elseif s:sub(i, i + 3) == 'null' then return nil, i + 4
    else local num = s:match('^-?[%d.eE+-]+', i) return tonumber(num), i + #num end
  end
  C_EncodingUtil = {
    EncodeBase64 = function(s, v)
      local u = 'Usage: local output = C_EncodingUtil.EncodeBase64(source [, variant])'
      if type(s) == 'number' then s = tostring(s) end
      if type(s) ~= 'string' then error("bad argument #1 to '?' (" .. u .. ')', 0) end
      v = v == nil and 0 or tonumber(v)
      if v ~= 0 and v ~= 1 then error("bad argument #2 to '?' (" .. u .. ')', 0) end
      local r = W.b64enc(s)
      if v == 1 then r = r:gsub('[+/]', { ['+'] = '-', ['/'] = '_' }) end
      return r
    end,
    DecodeBase64 = function(s, v)
      local u = 'Usage: local output = C_EncodingUtil.DecodeBase64(source [, variant])'
      if type(s) == 'number' then s = tostring(s) end
      if type(s) ~= 'string' then error("bad argument #1 to '?' (" .. u .. ')', 0) end
      v = v == nil and 0 or tonumber(v)
      if v ~= 0 and v ~= 1 then error("bad argument #2 to '?' (" .. u .. ')', 0) end
      if v == 1 then
        if #s % 4 ~= 0 then return '' end
        s = s:gsub('[-_]', { ['-'] = '+', ['_'] = '/' })
      end
      return W.b64dec(s)
    end,
    EncodeHex = function(s) return W.hexenc(s) end,
    DecodeHex = function(s) return W.hexdec(s) end,
    CompressString = function(s, m, l) return W.compress(s, m or 0, l or 0) end,
    DecompressString = function(s, m) local r = W.decompress(s, m or 0) if r == nil then error('Failed to decompress data', 2) end return r end,
    SerializeCBOR = function(v) local out = {} cbor_enc(v, out) return table.concat(out) end,
    DeserializeCBOR = function(s) local v = cbor_dec(s, 1) return v end,
    SerializeJSON = function(v) local out = {} jenc(v, out) return table.concat(out) end,
    DeserializeJSON = function(s) local v = jdec(s, 1) return v end,
  }
end
C_XMLUtil = stubNS({ GetTemplateInfo = function(n) return WD.tplInfo(n) end, GetTemplates = function() return {} end })
WD_CBONLY = { CLASS_TALENTS_SWITCH_TO_LOADOUT_BY_INDEX = true, CLASS_TALENTS_SWITCH_TO_LOADOUT_BY_NAME = true, CLASS_TALENTS_SWITCH_TO_SPECIALIZATION_BY_INDEX = true, CLASS_TALENTS_SWITCH_TO_SPECIALIZATION_BY_NAME = true, COMBAT_LOG_APPLY_FILTER_SETTINGS = true, COMBAT_LOG_REFILTER_ENTRIES = true, MINIMAP_PING = true, TOOLTIP_SHOW_ITEM_COMPARISON = true }
WD_CBEV = { COMBAT_LOG_EVENT = true, COMBAT_LOG_EVENT_UNFILTERED = true, ENCOUNTER_STATE_CHANGED = true }
function WD_isCbEvent(e) return type(e) == 'string' and WD.projectId() == 1 and (WD_CBONLY[e] or WD_CBEV[e]) and WD.isEvent(e) and true or false end
C_EventUtils = stubNS({
  IsEventValid = function(e) return type(e) == 'string' and not WD_CBONLY[e] and WD.isEvent(e) end,
  IsCallbackEvent = function(e) return WD_isCbEvent(e) end,
})
C_Seasons = stubNS({ HasActiveSeason = function() return false end })
Settings = stubNS({ RegisterCanvasLayoutCategory = function(f, name) return { ID = name, GetID = function() return name end } end, RegisterVerticalLayoutCategory = function(name) return { ID = name, GetID = function() return name end } end, RegisterAddOnCategory = function() end, OpenToCategory = function() end })
function InterfaceOptions_AddCategory() end
function InterfaceOptionsFrame_OpenToCategory() end
Enum = Enum or {}
LE_PARTY_CATEGORY_HOME, LE_PARTY_CATEGORY_INSTANCE = 1, 2
WOW_PROJECT_MAINLINE, WOW_PROJECT_CLASSIC, WOW_PROJECT_BURNING_CRUSADE_CLASSIC, WOW_PROJECT_WRATH_CLASSIC, WOW_PROJECT_CATACLYSM_CLASSIC, WOW_PROJECT_MISTS_CLASSIC = 1, 2, 5, 11, 14, 19
WOW_PROJECT_ID = WD.projectId()
WOW_PROJECT_CAMELOT = 18

do
  local M = 0xFFFFFFFF
  local function u(x) x = math.floor(tonumber(x) or 0) if math.type(x) == 'float' then if x ~= x or x == math.huge or x == -math.huge then return 0 end x = x % 4294967296 if x >= 2147483648 then x = x - 4294967296 end x = math.tointeger(x) end return x & M end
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
WD_CLASS_COLOR_DATA = {}
for k, v in pairs(RAID_CLASS_COLORS) do WD_CLASS_COLOR_DATA[k] = v end
WD_CLASS_COLOR_DATA.ADVENTURER = { r = 0.78, g = 0.61, b = 0.43, colorStr = 'ffc69b6d' }
WD_CLASS_COLOR_DATA.TRAVELER = { r = 0.78, g = 0.61, b = 0.43, colorStr = 'ffc69b6d' }
C_ClassColor = C_ClassColor or {}
function C_ClassColor.GetClassColor(className)
  local d = WD_CLASS_COLOR_DATA[className]
  if not d then return nil end
  if CreateColor then local c = CreateColor(d.r, d.g, d.b, 1) return c end
  return { r = d.r, g = d.g, b = d.b, a = 1, colorStr = d.colorStr }
end
function GetClassColor(className)
  local d = WD_CLASS_COLOR_DATA[className]
  if not d then return 1, 1, 1, 'ffffffff' end
  return d.r, d.g, d.b, d.colorStr
end
NORMAL_FONT_COLOR_CODE, HIGHLIGHT_FONT_COLOR_CODE, RED_FONT_COLOR_CODE, GREEN_FONT_COLOR_CODE, GRAY_FONT_COLOR_CODE, FONT_COLOR_CODE_CLOSE = '|cffffd200', '|cffffffff', '|cffff2020', '|cff20ff20', '|cff808080', '|r'
OKAY, CANCEL, YES, NO, ACCEPT, CLOSE, DEFAULT, RESET, SETTINGS, ENABLE, DISABLE, NONE = 'Okay', 'Cancel', 'Yes', 'No', 'Accept', 'Close', 'Default', 'Reset', 'Settings', 'Enable', 'Disable', 'None'
StaticPopupDialogs = {}
function StaticPopup_Show(which, a1, a2, data) local d = StaticPopupDialogs[which] if d then wdprint('[Popup] ' .. string.format(d.text or which, a1 or '', a2 or '')) end end
function StaticPopup_Hide() end

local ttSerial = 0
function WD_tooltip(tt)
  if rawget(tt, '__wdtt') then return end
  rawset(tt, '__wdtt', true)
  local tname = tt:GetName()
  if not tname then ttSerial = ttSerial + 1 tname = 'WDTooltip' .. ttSerial end
  local lines, nl = {}, 0
  local function line(i)
    local p = lines[i]
    if p then return p end
    local L = _G[tname .. 'TextLeft' .. i] or tt:CreateFontString(tname .. 'TextLeft' .. i, 'ARTWORK', i == 1 and 'GameTooltipHeaderText' or 'GameTooltipText')
    local R = _G[tname .. 'TextRight' .. i] or tt:CreateFontString(tname .. 'TextRight' .. i, 'ARTWORK', i == 1 and 'GameTooltipHeaderText' or 'GameTooltipText')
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
  local owner, anchorType = nil, 'ANCHOR_LEFT'
  local ANCHORS = { ANCHOR_BOTTOM = 1, ANCHOR_BOTTOMLEFT = 1, ANCHOR_BOTTOMRIGHT = 1, ANCHOR_CURSOR = 1, ANCHOR_CURSOR_RIGHT = 1, ANCHOR_LEFT = 1, ANCHOR_NONE = 1, ANCHOR_PRESERVE = 1, ANCHOR_RIGHT = 1, ANCHOR_TOP = 1, ANCHOR_TOPLEFT = 1, ANCHOR_TOPRIGHT = 1 }
  rawset(tt, 'GetAnchorType', function() return anchorType end)
  rawset(tt, 'SetAnchorType', function(self, a) if ANCHORS[a] then anchorType = a end end)
  rawset(tt, 'SetOwner', function(self, o, anchor, x, y)
    if type(o) ~= 'table' then error('Usage: ' .. (self:GetName() or 'GameTooltip') .. ':SetOwner(owner [, anchorType, x, y])', 2) end
    owner = o
    nl = 0
    self:ClearAllPoints()
    if not ANCHORS[anchor] then anchor = 'ANCHOR_LEFT' end
    anchorType = anchor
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
local xmlsrcCache = {}
function WD_xmlscript(id, h, kind, val, mode, chunk, key)
  local o = objs[id]
  local f
  if kind == 'src' then
    f = key and xmlsrcCache[key]
    if not f then
      local c, e = load(val, chunk)
      if not c then wderr(e, '') return end
      f = c()
      if key and f then xmlsrcCache[key] = f end
    end
  elseif kind == 'func' then
    f = _G[val]
    if type(f) ~= 'function' then f = nil end
  elseif kind == 'method' then
    f = o[val]
    if type(f) ~= 'function' then f = nil end
  end
  if not f then
    if mode ~= 'ipre' and mode ~= 'ipost' then LUAM.SetScript(o, h, nil) end
    return
  end
  if chunk == 'quiet' then local g = f f = function(...) pcall(g, ...) end end
  if mode == 'ipre' or mode == 'ipost' then
    intr[o] = intr[o] or {} intr[o][h] = intr[o][h] or {} intr[o][h][mode == 'ipre' and 0 or 2] = f
    call(rawget(o, 0), '__script', h, true, MOUSE[h])
    return
  end
  local prev = scripts[o] and scripts[o][h]
  if prev and mode == 'prepend' then f = compose(prev, f) elseif prev and mode == 'append' then f = compose(f, prev) end
  LUAM.SetScript(o, h, f)
end
C_Texture = stubNS({ GetAtlasInfo = function(n) return WD.atlas(n) end })
setmetatable(_G, { __index = function(t, k) if type(k) == 'string' then local f = WD.font(k) if f then rawset(t, k, f) return f end if k:sub(1, 2) == 'C_' and WD.isNS(k) then local ns = stubNS() rawset(t, k, ns) return ns end end end })
function CreateFont(name) if name == nil then error('Usage: CreateFont("name")', 0) end return WD.newFont(tostring(name)) end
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
debug = nil
