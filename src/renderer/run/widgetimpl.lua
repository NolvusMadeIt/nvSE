local FS = setmetatable({}, { __mode = "k" })
local INIT = {}
local OT = {}
local function __F(self) local f = FS[self] if not f then local ot = self.GetObjectType and self:GetObjectType() or "Frame" f = setmetatable({}, { __index = INIT[ot] or INIT.Frame }) FS[self] = f end return f end
WD_WFIELDS = __F
WD_WIMPL = OT
INIT["Actor"] = {["forbidden"]=false,["alpha"]=1,["scale"]=1,["shown"]=true,["animationBlendOperation"]=1,["autoDress"]=true,["desaturation"]=0,["obeyHideInTransmogFlag"]=false,["pitch"]=0,["roll"]=0,["useTransmogChoices"]=false,["useTransmogSkin"]=false,["yaw"]=0}
OT["Actor"] = {["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetAlpha"]=function(self) local f = __F(self) return f.alpha end,
["GetScale"]=function(self) local f = __F(self) return f.scale end,
["IsShown"]=function(self) local f = __F(self) return f.shown end,
["SetAlpha"]=(function() return function(self, alpha)
  __F(self).alpha = alpha < 0 and 0 or alpha > 1 and 1 or alpha
end
 end)(),
["SetScale"]=(function() return function(self, scale)
  if scale > 0 then
    __F(self).scale = scale
  end
end
 end)(),
["GetAnimationBlendOperation"]=function(self) local f = __F(self) return f.animationBlendOperation end,
["GetAutoDress"]=function(self) local f = __F(self) return f.autoDress end,
["GetDesaturation"]=function(self) local f = __F(self) return f.desaturation end,
["GetObeyHideInTransmogFlag"]=function(self) local f = __F(self) return f.obeyHideInTransmogFlag end,
["GetParticleOverrideScale"]=function(self) local f = __F(self) return f.particleOverrideScale end,
["GetPitch"]=function(self) local f = __F(self) return f.pitch end,
["GetRoll"]=function(self) local f = __F(self) return f.roll end,
["GetUseTransmogChoices"]=function(self) local f = __F(self) return f.useTransmogChoices end,
["GetUseTransmogSkin"]=function(self) local f = __F(self) return f.useTransmogSkin end,
["GetYaw"]=function(self) local f = __F(self) return f.yaw end,
["SetAnimationBlendOperation"]=function(self, a0) local f = __F(self) f.animationBlendOperation = a0 end,
["SetAutoDress"]=function(self, a0) local f = __F(self) f.autoDress = a0 end,
["SetDesaturation"]=function(self, a0) local f = __F(self) f.desaturation = a0 end,
["SetObeyHideInTransmogFlag"]=function(self, a0) local f = __F(self) f.obeyHideInTransmogFlag = a0 end,
["SetParticleOverrideScale"]=function(self, a0) local f = __F(self) f.particleOverrideScale = a0 end,
["SetPitch"]=function(self, a0) local f = __F(self) f.pitch = a0 end,
["SetRoll"]=function(self, a0) local f = __F(self) f.roll = a0 end,
["SetUseTransmogChoices"]=function(self, a0) local f = __F(self) f.useTransmogChoices = a0 end,
["SetUseTransmogSkin"]=function(self, a0) local f = __F(self) f.useTransmogSkin = a0 end,
["SetYaw"]=function(self, a0) local f = __F(self) f.yaw = a0 end}
INIT["Alpha"] = {["forbidden"]=false,["endDelay"]=0,["order"]=0,["smoothing"]="NONE",["smoothProgress"]=0,["startDelay"]=0,["fromAlpha"]=0,["toAlpha"]=0}
OT["Alpha"] = {["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetEndDelay"]=function(self) local f = __F(self) return f.endDelay end,
["GetOrder"]=function(self) local f = __F(self) return f.order end,
["GetRegionParent"]=(function() return function(self)
  return __F(self).parent.parent
end
 end)(),
["GetSmoothing"]=function(self) local f = __F(self) return f.smoothing end,
["GetSmoothProgress"]=function(self) local f = __F(self) return f.smoothProgress end,
["GetStartDelay"]=function(self) local f = __F(self) return f.startDelay end,
["GetTarget"]=(function() return function(self)
  -- TODO decouple from this default
  return __F(self).parent.parent
end
 end)(),
["SetOrder"]=function(self, a0) local f = __F(self) f.order = a0 end,
["SetSmoothing"]=function(self, a0) local f = __F(self) f.smoothing = a0 end,
["SetSmoothProgress"]=function(self, a0) local f = __F(self) f.smoothProgress = a0 end,
["GetFromAlpha"]=function(self) local f = __F(self) return f.fromAlpha end,
["GetToAlpha"]=function(self) local f = __F(self) return f.toAlpha end,
["SetFromAlpha"]=function(self, a0) local f = __F(self) f.fromAlpha = a0 end,
["SetToAlpha"]=function(self, a0) local f = __F(self) f.toAlpha = a0 end}
INIT["AnimatableObject"] = {}
OT["AnimatableObject"] = {["GetAnimationGroups"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).animationGroups:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)()}
INIT["Animation"] = {["forbidden"]=false,["endDelay"]=0,["order"]=0,["smoothing"]="NONE",["smoothProgress"]=0,["startDelay"]=0}
OT["Animation"] = {["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetEndDelay"]=function(self) local f = __F(self) return f.endDelay end,
["GetOrder"]=function(self) local f = __F(self) return f.order end,
["GetRegionParent"]=(function() return function(self)
  return __F(self).parent.parent
end
 end)(),
["GetSmoothing"]=function(self) local f = __F(self) return f.smoothing end,
["GetSmoothProgress"]=function(self) local f = __F(self) return f.smoothProgress end,
["GetStartDelay"]=function(self) local f = __F(self) return f.startDelay end,
["GetTarget"]=(function() return function(self)
  -- TODO decouple from this default
  return __F(self).parent.parent
end
 end)(),
["SetOrder"]=function(self, a0) local f = __F(self) f.order = a0 end,
["SetSmoothing"]=function(self, a0) local f = __F(self) f.smoothing = a0 end,
["SetSmoothProgress"]=function(self, a0) local f = __F(self) f.smoothProgress = a0 end}
INIT["AnimationGroup"] = {["forbidden"]=false,["animationSpeedMultiplier"]=1,["looping"]="NONE"}
OT["AnimationGroup"] = {["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetAnimations"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).animations:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetAnimationSpeedMultiplier"]=function(self) local f = __F(self) return f.animationSpeedMultiplier end,
["GetLooping"]=function(self) local f = __F(self) return f.looping end,
["SetAnimationSpeedMultiplier"]=function(self, a0) local f = __F(self) f.animationSpeedMultiplier = a0 end,
["SetLooping"]=function(self, a0) local f = __F(self) f.looping = a0 end}
INIT["ArchaeologyDigSiteFrame"] = {["forbidden"]=false,["alpha"]=1,["scale"]=1,["shown"]=true,["collapsesLayout"]=false,["dirty"]=false,["explicitlyProtected"]=false,["height"]=0,["isIgnoringParentAlpha"]=false,["isIgnoringParentScale"]=false,["mouseClickEnabled"]=false,["mouseMotionEnabled"]=false,["mouseWheelEnabled"]=false,["valid"]=false,["width"]=0,["dontSavePosition"]=false,["flattensRenderLayers"]=false,["frameLevel"]=0,["frameStrata"]="MEDIUM",["hasFixedFrameLevel"]=false,["hasFixedFrameStrata"]=false,["hitBottom"]=0,["hitLeft"]=0,["hitRight"]=0,["hitTop"]=0,["hyperlinkPropagateToParent"]=false,["hyperlinksEnabled"]=false,["id"]=0,["isClampedToScreen"]=false,["isUserPlaced"]=false,["maxResizeHeight"]=0,["maxResizeWidth"]=0,["minResizeHeight"]=0,["minResizeWidth"]=0,["movable"]=false,["propagateKeyboardInput"]=false,["resizable"]=false,["toplevel"]=false,["mapID"]=0}
OT["ArchaeologyDigSiteFrame"] = {["GetAnimationGroups"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).animationGroups:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetAlpha"]=function(self) local f = __F(self) return f.alpha end,
["GetScale"]=function(self) local f = __F(self) return f.scale end,
["IsShown"]=function(self) local f = __F(self) return f.shown end,
["SetAlpha"]=(function() return function(self, alpha)
  __F(self).alpha = alpha < 0 and 0 or alpha > 1 and 1 or alpha
end
 end)(),
["SetScale"]=(function() return function(self, scale)
  if scale > 0 then
    __F(self).scale = scale
  end
end
 end)(),
["CollapsesLayout"]=function(self) local f = __F(self) return f.collapsesLayout end,
["EnableMouse"]=(function() return function(self, value)
  __F(self).mouseClickEnabled = not not value
  __F(self).mouseMotionEnabled = not not value
end
 end)(),
["EnableMouseWheel"]=function(self, a0) local f = __F(self) f.mouseWheelEnabled = a0 end,
["GetEffectiveScale"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentScale then
    return __F(self).scale
  else
    return __F(self).parent:GetEffectiveScale() * __F(self).scale
  end
end
 end)(),
["IsIgnoringParentAlpha"]=function(self) local f = __F(self) return f.isIgnoringParentAlpha end,
["IsIgnoringParentScale"]=function(self) local f = __F(self) return f.isIgnoringParentScale end,
["IsMouseClickEnabled"]=function(self) local f = __F(self) return f.mouseClickEnabled end,
["IsMouseEnabled"]=(function() return function(self)
  return __F(self).mouseClickEnabled and __F(self).mouseMotionEnabled
end
 end)(),
["IsMouseMotionEnabled"]=function(self) local f = __F(self) return f.mouseMotionEnabled end,
["IsMouseWheelEnabled"]=function(self) local f = __F(self) return f.mouseWheelEnabled end,
["IsProtected"]=(function() return function(self)
  -- TODO walk anchor hierarchy
  return __F(self).explicitlyProtected, __F(self).explicitlyProtected
end
 end)(),
["SetCollapsesLayout"]=function(self, a0) local f = __F(self) f.collapsesLayout = a0 end,
["SetIgnoreParentAlpha"]=function(self, a0) local f = __F(self) f.isIgnoringParentAlpha = a0 end,
["SetIgnoreParentScale"]=function(self, a0) local f = __F(self) f.isIgnoringParentScale = a0 end,
["SetMouseClickEnabled"]=function(self, a0) local f = __F(self) f.mouseClickEnabled = a0 end,
["SetMouseMotionEnabled"]=function(self, a0) local f = __F(self) f.mouseMotionEnabled = a0 end,
["DoesHyperlinkPropagateToParent"]=function(self) local f = __F(self) return f.hyperlinkPropagateToParent end,
["GetAttribute"]=(function() return function(self, arg1, arg2, ...)
  local attrs = __F(self).attributes
  if arg1 and not arg2 then
    return attrs[arg1]
  elseif not arg2 or select('#', ...) == 0 then
    local taint = _G.THETAINT and '\nLua Taint: ' .. _G.THETAINT or ''
    error('Arguments: ("name")' .. taint, 0)
  else
    arg1 = arg1 or ''
    local arg3 = (...) or ''
    local keys = {
      arg1 .. arg2 .. arg3,
      '*' .. arg2 .. arg3,
      arg1 .. arg2 .. '*',
      '*' .. arg2 .. '*',
      arg2,
    }
    for _, k in ipairs(keys) do
      if attrs[k] ~= nil then
        return attrs[k]
      end
    end
    return nil
  end
end
 end)(),
["GetChildren"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).children:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetDontSavePosition"]=function(self) local f = __F(self) return f.dontSavePosition end,
["GetEffectiveAlpha"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentAlpha then
    return __F(self).alpha
  else
    return __F(self).parent:GetEffectiveAlpha() * __F(self).alpha
  end
end
 end)(),
["GetFlattensRenderLayers"]=function(self) local f = __F(self) return f.flattensRenderLayers end,
["GetFrameLevel"]=function(self) local f = __F(self) return f.frameLevel end,
["GetFrameStrata"]=function(self) local f = __F(self) return f.frameStrata end,
["GetHitRectInsets"]=function(self) local f = __F(self) return f.hitLeft, f.hitRight, f.hitTop, f.hitBottom end,
["GetHyperlinksEnabled"]=function(self) local f = __F(self) return f.hyperlinksEnabled end,
["GetID"]=function(self) local f = __F(self) return f.id end,
["GetNumChildren"]=(function() return function(self)
  local n = 0
  for _ in __F(self).children:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetNumRegions"]=(function() return function(self)
  local n = 0
  for _ in __F(self).regions:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetPropagateKeyboardInput"]=function(self) local f = __F(self) return f.propagateKeyboardInput end,
["GetRegions"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).regions:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetResizeBounds"]=function(self) local f = __F(self) return f.minResizeWidth, f.minResizeHeight, f.maxResizeWidth, f.maxResizeHeight end,
["HasFixedFrameLevel"]=function(self) local f = __F(self) return f.hasFixedFrameLevel end,
["HasFixedFrameStrata"]=function(self) local f = __F(self) return f.hasFixedFrameStrata end,
["IsClampedToScreen"]=function(self) local f = __F(self) return f.isClampedToScreen end,
["IsMovable"]=function(self) local f = __F(self) return f.movable end,
["IsResizable"]=function(self) local f = __F(self) return f.resizable end,
["IsToplevel"]=function(self) local f = __F(self) return f.toplevel end,
["IsUserPlaced"]=function(self) local f = __F(self) return f.isUserPlaced end,
["SetAttributeNoHandler"]=(function() return function(self, name, value)
  __F(self).attributes[name] = value
end
 end)(),
["SetClampedToScreen"]=function(self, a0) local f = __F(self) f.isClampedToScreen = a0 end,
["SetDontSavePosition"]=function(self, a0) local f = __F(self) f.dontSavePosition = a0 end,
["SetFixedFrameLevel"]=function(self, a0) local f = __F(self) f.hasFixedFrameLevel = a0 end,
["SetFixedFrameStrata"]=function(self, a0) local f = __F(self) f.hasFixedFrameStrata = a0 end,
["SetFlattensRenderLayers"]=function(self, a0) local f = __F(self) f.flattensRenderLayers = a0 end,
["SetFrameLevel"]=(function() return function(self, level)
  __F(self).frameLevel = assert(tonumber(level), 'invalid level')
  for kid in __F(self).children:entries() do
    if not kid:HasFixedFrameLevel() then
      kid:SetFrameLevel(__F(self).frameLevel + 1)
    end
  end
end
 end)(),
["SetFrameStrata"]=function(self, a0) local f = __F(self) f.frameStrata = a0 end,
["SetHitRectInsets"]=function(self, a0, a1, a2, a3) local f = __F(self) f.hitLeft = a0 f.hitRight = a1 f.hitTop = a2 f.hitBottom = a3 end,
["SetHyperlinkPropagateToParent"]=function(self, a0) local f = __F(self) f.hyperlinkPropagateToParent = a0 end,
["SetHyperlinksEnabled"]=function(self, a0) local f = __F(self) f.hyperlinksEnabled = a0 end,
["SetID"]=function(self, a0) local f = __F(self) f.id = a0 end,
["SetMovable"]=function(self, a0) local f = __F(self) f.movable = a0 end,
["SetPropagateKeyboardInput"]=function(self, a0) local f = __F(self) f.propagateKeyboardInput = a0 end,
["SetResizable"]=function(self, a0) local f = __F(self) f.resizable = a0 end,
["SetResizeBounds"]=(function() return function(self, lw, lh, hw, hh)
  lw = assert(tonumber(lw))
  lh = assert(tonumber(lh))
  hw = tonumber(hw) or 0
  hh = tonumber(hh) or 0
  __F(self).minResizeWidth = lw
  __F(self).minResizeHeight = lh
  __F(self).maxResizeWidth = hw
  __F(self).maxResizeHeight = hh
end
 end)(),
["SetToplevel"]=function(self, a0) local f = __F(self) f.toplevel = a0 end,
["SetUserPlaced"]=function(self, a0) local f = __F(self) f.isUserPlaced = a0 end,
["GetMapID"]=function(self) local f = __F(self) return f.mapID end,
["SetMapID"]=function(self, a0) local f = __F(self) f.mapID = a0 end}
INIT["Browser"] = {["forbidden"]=false,["alpha"]=1,["scale"]=1,["shown"]=true,["collapsesLayout"]=false,["dirty"]=false,["explicitlyProtected"]=false,["height"]=0,["isIgnoringParentAlpha"]=false,["isIgnoringParentScale"]=false,["mouseClickEnabled"]=false,["mouseMotionEnabled"]=false,["mouseWheelEnabled"]=false,["valid"]=false,["width"]=0,["dontSavePosition"]=false,["flattensRenderLayers"]=false,["frameLevel"]=0,["frameStrata"]="MEDIUM",["hasFixedFrameLevel"]=false,["hasFixedFrameStrata"]=false,["hitBottom"]=0,["hitLeft"]=0,["hitRight"]=0,["hitTop"]=0,["hyperlinkPropagateToParent"]=false,["hyperlinksEnabled"]=false,["id"]=0,["isClampedToScreen"]=false,["isUserPlaced"]=false,["maxResizeHeight"]=0,["maxResizeWidth"]=0,["minResizeHeight"]=0,["minResizeWidth"]=0,["movable"]=false,["propagateKeyboardInput"]=false,["resizable"]=false,["toplevel"]=false}
OT["Browser"] = {["GetAnimationGroups"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).animationGroups:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetAlpha"]=function(self) local f = __F(self) return f.alpha end,
["GetScale"]=function(self) local f = __F(self) return f.scale end,
["IsShown"]=function(self) local f = __F(self) return f.shown end,
["SetAlpha"]=(function() return function(self, alpha)
  __F(self).alpha = alpha < 0 and 0 or alpha > 1 and 1 or alpha
end
 end)(),
["SetScale"]=(function() return function(self, scale)
  if scale > 0 then
    __F(self).scale = scale
  end
end
 end)(),
["CollapsesLayout"]=function(self) local f = __F(self) return f.collapsesLayout end,
["EnableMouse"]=(function() return function(self, value)
  __F(self).mouseClickEnabled = not not value
  __F(self).mouseMotionEnabled = not not value
end
 end)(),
["EnableMouseWheel"]=function(self, a0) local f = __F(self) f.mouseWheelEnabled = a0 end,
["GetEffectiveScale"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentScale then
    return __F(self).scale
  else
    return __F(self).parent:GetEffectiveScale() * __F(self).scale
  end
end
 end)(),
["IsIgnoringParentAlpha"]=function(self) local f = __F(self) return f.isIgnoringParentAlpha end,
["IsIgnoringParentScale"]=function(self) local f = __F(self) return f.isIgnoringParentScale end,
["IsMouseClickEnabled"]=function(self) local f = __F(self) return f.mouseClickEnabled end,
["IsMouseEnabled"]=(function() return function(self)
  return __F(self).mouseClickEnabled and __F(self).mouseMotionEnabled
end
 end)(),
["IsMouseMotionEnabled"]=function(self) local f = __F(self) return f.mouseMotionEnabled end,
["IsMouseWheelEnabled"]=function(self) local f = __F(self) return f.mouseWheelEnabled end,
["IsProtected"]=(function() return function(self)
  -- TODO walk anchor hierarchy
  return __F(self).explicitlyProtected, __F(self).explicitlyProtected
end
 end)(),
["SetCollapsesLayout"]=function(self, a0) local f = __F(self) f.collapsesLayout = a0 end,
["SetIgnoreParentAlpha"]=function(self, a0) local f = __F(self) f.isIgnoringParentAlpha = a0 end,
["SetIgnoreParentScale"]=function(self, a0) local f = __F(self) f.isIgnoringParentScale = a0 end,
["SetMouseClickEnabled"]=function(self, a0) local f = __F(self) f.mouseClickEnabled = a0 end,
["SetMouseMotionEnabled"]=function(self, a0) local f = __F(self) f.mouseMotionEnabled = a0 end,
["DoesHyperlinkPropagateToParent"]=function(self) local f = __F(self) return f.hyperlinkPropagateToParent end,
["GetAttribute"]=(function() return function(self, arg1, arg2, ...)
  local attrs = __F(self).attributes
  if arg1 and not arg2 then
    return attrs[arg1]
  elseif not arg2 or select('#', ...) == 0 then
    local taint = _G.THETAINT and '\nLua Taint: ' .. _G.THETAINT or ''
    error('Arguments: ("name")' .. taint, 0)
  else
    arg1 = arg1 or ''
    local arg3 = (...) or ''
    local keys = {
      arg1 .. arg2 .. arg3,
      '*' .. arg2 .. arg3,
      arg1 .. arg2 .. '*',
      '*' .. arg2 .. '*',
      arg2,
    }
    for _, k in ipairs(keys) do
      if attrs[k] ~= nil then
        return attrs[k]
      end
    end
    return nil
  end
end
 end)(),
["GetChildren"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).children:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetDontSavePosition"]=function(self) local f = __F(self) return f.dontSavePosition end,
["GetEffectiveAlpha"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentAlpha then
    return __F(self).alpha
  else
    return __F(self).parent:GetEffectiveAlpha() * __F(self).alpha
  end
end
 end)(),
["GetFlattensRenderLayers"]=function(self) local f = __F(self) return f.flattensRenderLayers end,
["GetFrameLevel"]=function(self) local f = __F(self) return f.frameLevel end,
["GetFrameStrata"]=function(self) local f = __F(self) return f.frameStrata end,
["GetHitRectInsets"]=function(self) local f = __F(self) return f.hitLeft, f.hitRight, f.hitTop, f.hitBottom end,
["GetHyperlinksEnabled"]=function(self) local f = __F(self) return f.hyperlinksEnabled end,
["GetID"]=function(self) local f = __F(self) return f.id end,
["GetNumChildren"]=(function() return function(self)
  local n = 0
  for _ in __F(self).children:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetNumRegions"]=(function() return function(self)
  local n = 0
  for _ in __F(self).regions:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetPropagateKeyboardInput"]=function(self) local f = __F(self) return f.propagateKeyboardInput end,
["GetRegions"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).regions:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetResizeBounds"]=function(self) local f = __F(self) return f.minResizeWidth, f.minResizeHeight, f.maxResizeWidth, f.maxResizeHeight end,
["HasFixedFrameLevel"]=function(self) local f = __F(self) return f.hasFixedFrameLevel end,
["HasFixedFrameStrata"]=function(self) local f = __F(self) return f.hasFixedFrameStrata end,
["IsClampedToScreen"]=function(self) local f = __F(self) return f.isClampedToScreen end,
["IsMovable"]=function(self) local f = __F(self) return f.movable end,
["IsResizable"]=function(self) local f = __F(self) return f.resizable end,
["IsToplevel"]=function(self) local f = __F(self) return f.toplevel end,
["IsUserPlaced"]=function(self) local f = __F(self) return f.isUserPlaced end,
["SetAttributeNoHandler"]=(function() return function(self, name, value)
  __F(self).attributes[name] = value
end
 end)(),
["SetClampedToScreen"]=function(self, a0) local f = __F(self) f.isClampedToScreen = a0 end,
["SetDontSavePosition"]=function(self, a0) local f = __F(self) f.dontSavePosition = a0 end,
["SetFixedFrameLevel"]=function(self, a0) local f = __F(self) f.hasFixedFrameLevel = a0 end,
["SetFixedFrameStrata"]=function(self, a0) local f = __F(self) f.hasFixedFrameStrata = a0 end,
["SetFlattensRenderLayers"]=function(self, a0) local f = __F(self) f.flattensRenderLayers = a0 end,
["SetFrameLevel"]=(function() return function(self, level)
  __F(self).frameLevel = assert(tonumber(level), 'invalid level')
  for kid in __F(self).children:entries() do
    if not kid:HasFixedFrameLevel() then
      kid:SetFrameLevel(__F(self).frameLevel + 1)
    end
  end
end
 end)(),
["SetFrameStrata"]=function(self, a0) local f = __F(self) f.frameStrata = a0 end,
["SetHitRectInsets"]=function(self, a0, a1, a2, a3) local f = __F(self) f.hitLeft = a0 f.hitRight = a1 f.hitTop = a2 f.hitBottom = a3 end,
["SetHyperlinkPropagateToParent"]=function(self, a0) local f = __F(self) f.hyperlinkPropagateToParent = a0 end,
["SetHyperlinksEnabled"]=function(self, a0) local f = __F(self) f.hyperlinksEnabled = a0 end,
["SetID"]=function(self, a0) local f = __F(self) f.id = a0 end,
["SetMovable"]=function(self, a0) local f = __F(self) f.movable = a0 end,
["SetPropagateKeyboardInput"]=function(self, a0) local f = __F(self) f.propagateKeyboardInput = a0 end,
["SetResizable"]=function(self, a0) local f = __F(self) f.resizable = a0 end,
["SetResizeBounds"]=(function() return function(self, lw, lh, hw, hh)
  lw = assert(tonumber(lw))
  lh = assert(tonumber(lh))
  hw = tonumber(hw) or 0
  hh = tonumber(hh) or 0
  __F(self).minResizeWidth = lw
  __F(self).minResizeHeight = lh
  __F(self).maxResizeWidth = hw
  __F(self).maxResizeHeight = hh
end
 end)(),
["SetToplevel"]=function(self, a0) local f = __F(self) f.toplevel = a0 end,
["SetUserPlaced"]=function(self, a0) local f = __F(self) f.isUserPlaced = a0 end}
INIT["Button"] = {["forbidden"]=false,["alpha"]=1,["scale"]=1,["shown"]=true,["collapsesLayout"]=false,["dirty"]=false,["explicitlyProtected"]=false,["height"]=0,["isIgnoringParentAlpha"]=false,["isIgnoringParentScale"]=false,["mouseClickEnabled"]=false,["mouseMotionEnabled"]=false,["mouseWheelEnabled"]=false,["valid"]=false,["width"]=0,["dontSavePosition"]=false,["flattensRenderLayers"]=false,["frameLevel"]=0,["frameStrata"]="MEDIUM",["hasFixedFrameLevel"]=false,["hasFixedFrameStrata"]=false,["hitBottom"]=0,["hitLeft"]=0,["hitRight"]=0,["hitTop"]=0,["hyperlinkPropagateToParent"]=false,["hyperlinksEnabled"]=false,["id"]=0,["isClampedToScreen"]=false,["isUserPlaced"]=false,["maxResizeHeight"]=0,["maxResizeWidth"]=0,["minResizeHeight"]=0,["minResizeWidth"]=0,["movable"]=false,["propagateKeyboardInput"]=false,["resizable"]=false,["toplevel"]=false,["beingClicked"]=false,["buttonLocked"]=false,["buttonState"]="NORMAL",["motionScriptsWhileDisabled"]=false,["pushedTextOffsetX"]=0,["pushedTextOffsetY"]=0}
OT["Button"] = {["GetAnimationGroups"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).animationGroups:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetAlpha"]=function(self) local f = __F(self) return f.alpha end,
["GetScale"]=function(self) local f = __F(self) return f.scale end,
["IsShown"]=function(self) local f = __F(self) return f.shown end,
["SetAlpha"]=(function() return function(self, alpha)
  __F(self).alpha = alpha < 0 and 0 or alpha > 1 and 1 or alpha
end
 end)(),
["SetScale"]=(function() return function(self, scale)
  if scale > 0 then
    __F(self).scale = scale
  end
end
 end)(),
["CollapsesLayout"]=function(self) local f = __F(self) return f.collapsesLayout end,
["EnableMouse"]=(function() return function(self, value)
  __F(self).mouseClickEnabled = not not value
  __F(self).mouseMotionEnabled = not not value
end
 end)(),
["EnableMouseWheel"]=function(self, a0) local f = __F(self) f.mouseWheelEnabled = a0 end,
["GetEffectiveScale"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentScale then
    return __F(self).scale
  else
    return __F(self).parent:GetEffectiveScale() * __F(self).scale
  end
end
 end)(),
["IsIgnoringParentAlpha"]=function(self) local f = __F(self) return f.isIgnoringParentAlpha end,
["IsIgnoringParentScale"]=function(self) local f = __F(self) return f.isIgnoringParentScale end,
["IsMouseClickEnabled"]=function(self) local f = __F(self) return f.mouseClickEnabled end,
["IsMouseEnabled"]=(function() return function(self)
  return __F(self).mouseClickEnabled and __F(self).mouseMotionEnabled
end
 end)(),
["IsMouseMotionEnabled"]=function(self) local f = __F(self) return f.mouseMotionEnabled end,
["IsMouseWheelEnabled"]=function(self) local f = __F(self) return f.mouseWheelEnabled end,
["IsProtected"]=(function() return function(self)
  -- TODO walk anchor hierarchy
  return __F(self).explicitlyProtected, __F(self).explicitlyProtected
end
 end)(),
["SetCollapsesLayout"]=function(self, a0) local f = __F(self) f.collapsesLayout = a0 end,
["SetIgnoreParentAlpha"]=function(self, a0) local f = __F(self) f.isIgnoringParentAlpha = a0 end,
["SetIgnoreParentScale"]=function(self, a0) local f = __F(self) f.isIgnoringParentScale = a0 end,
["SetMouseClickEnabled"]=function(self, a0) local f = __F(self) f.mouseClickEnabled = a0 end,
["SetMouseMotionEnabled"]=function(self, a0) local f = __F(self) f.mouseMotionEnabled = a0 end,
["DoesHyperlinkPropagateToParent"]=function(self) local f = __F(self) return f.hyperlinkPropagateToParent end,
["GetAttribute"]=(function() return function(self, arg1, arg2, ...)
  local attrs = __F(self).attributes
  if arg1 and not arg2 then
    return attrs[arg1]
  elseif not arg2 or select('#', ...) == 0 then
    local taint = _G.THETAINT and '\nLua Taint: ' .. _G.THETAINT or ''
    error('Arguments: ("name")' .. taint, 0)
  else
    arg1 = arg1 or ''
    local arg3 = (...) or ''
    local keys = {
      arg1 .. arg2 .. arg3,
      '*' .. arg2 .. arg3,
      arg1 .. arg2 .. '*',
      '*' .. arg2 .. '*',
      arg2,
    }
    for _, k in ipairs(keys) do
      if attrs[k] ~= nil then
        return attrs[k]
      end
    end
    return nil
  end
end
 end)(),
["GetChildren"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).children:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetDontSavePosition"]=function(self) local f = __F(self) return f.dontSavePosition end,
["GetEffectiveAlpha"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentAlpha then
    return __F(self).alpha
  else
    return __F(self).parent:GetEffectiveAlpha() * __F(self).alpha
  end
end
 end)(),
["GetFlattensRenderLayers"]=function(self) local f = __F(self) return f.flattensRenderLayers end,
["GetFrameLevel"]=function(self) local f = __F(self) return f.frameLevel end,
["GetFrameStrata"]=function(self) local f = __F(self) return f.frameStrata end,
["GetHitRectInsets"]=function(self) local f = __F(self) return f.hitLeft, f.hitRight, f.hitTop, f.hitBottom end,
["GetHyperlinksEnabled"]=function(self) local f = __F(self) return f.hyperlinksEnabled end,
["GetID"]=function(self) local f = __F(self) return f.id end,
["GetNumChildren"]=(function() return function(self)
  local n = 0
  for _ in __F(self).children:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetNumRegions"]=(function() return function(self)
  local n = 0
  for _ in __F(self).regions:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetPropagateKeyboardInput"]=function(self) local f = __F(self) return f.propagateKeyboardInput end,
["GetRegions"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).regions:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetResizeBounds"]=function(self) local f = __F(self) return f.minResizeWidth, f.minResizeHeight, f.maxResizeWidth, f.maxResizeHeight end,
["HasFixedFrameLevel"]=function(self) local f = __F(self) return f.hasFixedFrameLevel end,
["HasFixedFrameStrata"]=function(self) local f = __F(self) return f.hasFixedFrameStrata end,
["IsClampedToScreen"]=function(self) local f = __F(self) return f.isClampedToScreen end,
["IsMovable"]=function(self) local f = __F(self) return f.movable end,
["IsResizable"]=function(self) local f = __F(self) return f.resizable end,
["IsToplevel"]=function(self) local f = __F(self) return f.toplevel end,
["IsUserPlaced"]=function(self) local f = __F(self) return f.isUserPlaced end,
["SetAttributeNoHandler"]=(function() return function(self, name, value)
  __F(self).attributes[name] = value
end
 end)(),
["SetClampedToScreen"]=function(self, a0) local f = __F(self) f.isClampedToScreen = a0 end,
["SetDontSavePosition"]=function(self, a0) local f = __F(self) f.dontSavePosition = a0 end,
["SetFixedFrameLevel"]=function(self, a0) local f = __F(self) f.hasFixedFrameLevel = a0 end,
["SetFixedFrameStrata"]=function(self, a0) local f = __F(self) f.hasFixedFrameStrata = a0 end,
["SetFlattensRenderLayers"]=function(self, a0) local f = __F(self) f.flattensRenderLayers = a0 end,
["SetFrameLevel"]=(function() return function(self, level)
  __F(self).frameLevel = assert(tonumber(level), 'invalid level')
  for kid in __F(self).children:entries() do
    if not kid:HasFixedFrameLevel() then
      kid:SetFrameLevel(__F(self).frameLevel + 1)
    end
  end
end
 end)(),
["SetFrameStrata"]=function(self, a0) local f = __F(self) f.frameStrata = a0 end,
["SetHitRectInsets"]=function(self, a0, a1, a2, a3) local f = __F(self) f.hitLeft = a0 f.hitRight = a1 f.hitTop = a2 f.hitBottom = a3 end,
["SetHyperlinkPropagateToParent"]=function(self, a0) local f = __F(self) f.hyperlinkPropagateToParent = a0 end,
["SetHyperlinksEnabled"]=function(self, a0) local f = __F(self) f.hyperlinksEnabled = a0 end,
["SetID"]=function(self, a0) local f = __F(self) f.id = a0 end,
["SetMovable"]=function(self, a0) local f = __F(self) f.movable = a0 end,
["SetPropagateKeyboardInput"]=function(self, a0) local f = __F(self) f.propagateKeyboardInput = a0 end,
["SetResizable"]=function(self, a0) local f = __F(self) f.resizable = a0 end,
["SetResizeBounds"]=(function() return function(self, lw, lh, hw, hh)
  lw = assert(tonumber(lw))
  lh = assert(tonumber(lh))
  hw = tonumber(hw) or 0
  hh = tonumber(hh) or 0
  __F(self).minResizeWidth = lw
  __F(self).minResizeHeight = lh
  __F(self).maxResizeWidth = hw
  __F(self).maxResizeHeight = hh
end
 end)(),
["SetToplevel"]=function(self, a0) local f = __F(self) f.toplevel = a0 end,
["SetUserPlaced"]=function(self, a0) local f = __F(self) f.isUserPlaced = a0 end,
["Disable"]=(function() return function(self)
  self:SetButtonState('DISABLED')
end
 end)(),
["Enable"]=(function() return function(self)
  self:SetEnabled(true)
end
 end)(),
["GetButtonState"]=function(self) local f = __F(self) return f.buttonState end,
["GetDisabledFontObject"]=function(self) local f = __F(self) return f.disabledFontObject end,
["GetDisabledTexture"]=function(self) local f = __F(self) return f.disabledTexture end,
["GetFontString"]=function(self) local f = __F(self) return f.fontstring end,
["GetHighlightFontObject"]=function(self) local f = __F(self) return f.highlightFontObject end,
["GetHighlightTexture"]=function(self) local f = __F(self) return f.highlightTexture end,
["GetMotionScriptsWhileDisabled"]=function(self) local f = __F(self) return f.motionScriptsWhileDisabled end,
["GetNormalFontObject"]=function(self) local f = __F(self) return f.normalFontObject end,
["GetNormalTexture"]=function(self) local f = __F(self) return f.normalTexture end,
["GetPushedTextOffset"]=function(self) local f = __F(self) return f.pushedTextOffsetX, f.pushedTextOffsetY end,
["GetPushedTexture"]=function(self) local f = __F(self) return f.pushedTexture end,
["GetText"]=(function() return function(self)
  local fs = __F(self).fontstring
  return fs and fs:GetText()
end
 end)(),
["IsEnabled"]=(function() return function(self)
  return __F(self).buttonState ~= 'DISABLED'
end
 end)(),
["RegisterForClicks"]=(function() local validValues = (function()
  local buttons = {
    'Any',
    'LeftButton',
    'RightButton',
    'MiddleButton',
    'Button4',
    'Button5',
  }
  local directions = { 'Up', 'Down' }
  local v = {}
  for _, b in ipairs(buttons) do
    for _, d in ipairs(directions) do
      v[(b .. d):lower()] = true
    end
  end
  return v
end)()
return function(self, ...)
  table.wipe(__F(self).registeredClicks)
  for i = 1, select('#', ...) do
    local clickType = select(i, ...)
    assert(type(clickType) == 'string', 'expected string, got ' .. type(clickType))
    local ltype = clickType:lower()
    assert(validValues[ltype], 'invalid click registration type ' .. clickType)
    __F(self).registeredClicks[ltype] = true
  end
end
 end)(),
["SetButtonState"]=(function() local function setShown(t, v)
  return t and t:SetShown(v)
end
return function(self, state, locked)
  __F(self).buttonState = state
  __F(self).buttonLocked = locked
  setShown(__F(self).disabledTexture, state == 'DISABLED')
  setShown(__F(self).normalTexture, state == 'NORMAL')
  setShown(__F(self).pushedTexture, state == 'PUSHED')
end
 end)(),
["SetDisabledAtlas"]=(function() return function(self, atlas)
  if not __F(self).disabledTexture then
    self:SetDisabledTexture(self:CreateTexture())
  end
  __F(self).disabledTexture:SetAtlas(atlas)
end
 end)(),
["SetDisabledFontObject"]=function(self, a0) local f = __F(self) f.disabledFontObject = a0 end,
["SetDisabledTexture"]=function(self, tex, ...) local f = __F(self) local t if type(tex) == "table" then t = tex elseif tex ~= nil then t = f.disabledTexture or (self.CreateTexture and self:CreateTexture()) if t and t.SetTexture then t:SetTexture(tex) end end f.disabledTexture = t end,
["SetEnabled"]=(function() return function(self, value)
  value = not not value
  if value ~= self:IsEnabled() then
    self:SetButtonState(value and 'NORMAL' or 'DISABLED')
  end
end
 end)(),
["SetFormattedText"]=(function() return function(self, ...)
  return self:SetText(string.format(...))
end
 end)(),
["SetHighlightAtlas"]=(function() return function(self, atlas)
  if not __F(self).highlightTexture then
    self:SetHighlightTexture(self:CreateTexture())
  end
  __F(self).highlightTexture:SetAtlas(atlas)
end
 end)(),
["SetHighlightFontObject"]=function(self, a0) local f = __F(self) f.highlightFontObject = a0 end,
["SetHighlightTexture"]=function(self, tex, ...) local f = __F(self) local t if type(tex) == "table" then t = tex elseif tex ~= nil then t = f.highlightTexture or (self.CreateTexture and self:CreateTexture()) if t and t.SetTexture then t:SetTexture(tex) end end f.highlightTexture = t if t then pcall(function() t:SetDrawLayer('HIGHLIGHT') end) end end,
["SetMotionScriptsWhileDisabled"]=function(self, a0) local f = __F(self) f.motionScriptsWhileDisabled = a0 end,
["SetNormalAtlas"]=(function() return function(self, atlas)
  if not __F(self).normalTexture then
    self:SetNormalTexture(self:CreateTexture())
  end
  __F(self).normalTexture:SetAtlas(atlas)
end
 end)(),
["SetNormalFontObject"]=function(self, a0) local f = __F(self) f.normalFontObject = a0 end,
["SetNormalTexture"]=function(self, tex, ...) local f = __F(self) local t if type(tex) == "table" then t = tex elseif tex ~= nil then t = f.normalTexture or (self.CreateTexture and self:CreateTexture()) if t and t.SetTexture then t:SetTexture(tex) end end f.normalTexture = t end,
["SetPushedAtlas"]=(function() return function(self, atlas)
  if not __F(self).pushedTexture then
    self:SetPushedTexture(self:CreateTexture())
  end
  __F(self).pushedTexture:SetAtlas(atlas)
end
 end)(),
["SetPushedTextOffset"]=function(self, a0, a1) local f = __F(self) f.pushedTextOffsetX = a0 f.pushedTextOffsetY = a1 end,
["SetPushedTexture"]=function(self, tex, ...) local f = __F(self) local t if type(tex) == "table" then t = tex elseif tex ~= nil then t = f.pushedTexture or (self.CreateTexture and self:CreateTexture()) if t and t.SetTexture then t:SetTexture(tex) end end f.pushedTexture = t end,
["SetText"]=(function() return function(self, text)
  __F(self).fontstring = __F(self).fontstring or self:CreateFontString()
  __F(self).fontstring:SetText(text)
end
 end)()}
INIT["CheckButton"] = {["forbidden"]=false,["alpha"]=1,["scale"]=1,["shown"]=true,["collapsesLayout"]=false,["dirty"]=false,["explicitlyProtected"]=false,["height"]=0,["isIgnoringParentAlpha"]=false,["isIgnoringParentScale"]=false,["mouseClickEnabled"]=false,["mouseMotionEnabled"]=false,["mouseWheelEnabled"]=false,["valid"]=false,["width"]=0,["dontSavePosition"]=false,["flattensRenderLayers"]=false,["frameLevel"]=0,["frameStrata"]="MEDIUM",["hasFixedFrameLevel"]=false,["hasFixedFrameStrata"]=false,["hitBottom"]=0,["hitLeft"]=0,["hitRight"]=0,["hitTop"]=0,["hyperlinkPropagateToParent"]=false,["hyperlinksEnabled"]=false,["id"]=0,["isClampedToScreen"]=false,["isUserPlaced"]=false,["maxResizeHeight"]=0,["maxResizeWidth"]=0,["minResizeHeight"]=0,["minResizeWidth"]=0,["movable"]=false,["propagateKeyboardInput"]=false,["resizable"]=false,["toplevel"]=false,["beingClicked"]=false,["buttonLocked"]=false,["buttonState"]="NORMAL",["motionScriptsWhileDisabled"]=false,["pushedTextOffsetX"]=0,["pushedTextOffsetY"]=0,["checked"]=false}
OT["CheckButton"] = {["GetAnimationGroups"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).animationGroups:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetAlpha"]=function(self) local f = __F(self) return f.alpha end,
["GetScale"]=function(self) local f = __F(self) return f.scale end,
["IsShown"]=function(self) local f = __F(self) return f.shown end,
["SetAlpha"]=(function() return function(self, alpha)
  __F(self).alpha = alpha < 0 and 0 or alpha > 1 and 1 or alpha
end
 end)(),
["SetScale"]=(function() return function(self, scale)
  if scale > 0 then
    __F(self).scale = scale
  end
end
 end)(),
["CollapsesLayout"]=function(self) local f = __F(self) return f.collapsesLayout end,
["EnableMouse"]=(function() return function(self, value)
  __F(self).mouseClickEnabled = not not value
  __F(self).mouseMotionEnabled = not not value
end
 end)(),
["EnableMouseWheel"]=function(self, a0) local f = __F(self) f.mouseWheelEnabled = a0 end,
["GetEffectiveScale"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentScale then
    return __F(self).scale
  else
    return __F(self).parent:GetEffectiveScale() * __F(self).scale
  end
end
 end)(),
["IsIgnoringParentAlpha"]=function(self) local f = __F(self) return f.isIgnoringParentAlpha end,
["IsIgnoringParentScale"]=function(self) local f = __F(self) return f.isIgnoringParentScale end,
["IsMouseClickEnabled"]=function(self) local f = __F(self) return f.mouseClickEnabled end,
["IsMouseEnabled"]=(function() return function(self)
  return __F(self).mouseClickEnabled and __F(self).mouseMotionEnabled
end
 end)(),
["IsMouseMotionEnabled"]=function(self) local f = __F(self) return f.mouseMotionEnabled end,
["IsMouseWheelEnabled"]=function(self) local f = __F(self) return f.mouseWheelEnabled end,
["IsProtected"]=(function() return function(self)
  -- TODO walk anchor hierarchy
  return __F(self).explicitlyProtected, __F(self).explicitlyProtected
end
 end)(),
["SetCollapsesLayout"]=function(self, a0) local f = __F(self) f.collapsesLayout = a0 end,
["SetIgnoreParentAlpha"]=function(self, a0) local f = __F(self) f.isIgnoringParentAlpha = a0 end,
["SetIgnoreParentScale"]=function(self, a0) local f = __F(self) f.isIgnoringParentScale = a0 end,
["SetMouseClickEnabled"]=function(self, a0) local f = __F(self) f.mouseClickEnabled = a0 end,
["SetMouseMotionEnabled"]=function(self, a0) local f = __F(self) f.mouseMotionEnabled = a0 end,
["DoesHyperlinkPropagateToParent"]=function(self) local f = __F(self) return f.hyperlinkPropagateToParent end,
["GetAttribute"]=(function() return function(self, arg1, arg2, ...)
  local attrs = __F(self).attributes
  if arg1 and not arg2 then
    return attrs[arg1]
  elseif not arg2 or select('#', ...) == 0 then
    local taint = _G.THETAINT and '\nLua Taint: ' .. _G.THETAINT or ''
    error('Arguments: ("name")' .. taint, 0)
  else
    arg1 = arg1 or ''
    local arg3 = (...) or ''
    local keys = {
      arg1 .. arg2 .. arg3,
      '*' .. arg2 .. arg3,
      arg1 .. arg2 .. '*',
      '*' .. arg2 .. '*',
      arg2,
    }
    for _, k in ipairs(keys) do
      if attrs[k] ~= nil then
        return attrs[k]
      end
    end
    return nil
  end
end
 end)(),
["GetChildren"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).children:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetDontSavePosition"]=function(self) local f = __F(self) return f.dontSavePosition end,
["GetEffectiveAlpha"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentAlpha then
    return __F(self).alpha
  else
    return __F(self).parent:GetEffectiveAlpha() * __F(self).alpha
  end
end
 end)(),
["GetFlattensRenderLayers"]=function(self) local f = __F(self) return f.flattensRenderLayers end,
["GetFrameLevel"]=function(self) local f = __F(self) return f.frameLevel end,
["GetFrameStrata"]=function(self) local f = __F(self) return f.frameStrata end,
["GetHitRectInsets"]=function(self) local f = __F(self) return f.hitLeft, f.hitRight, f.hitTop, f.hitBottom end,
["GetHyperlinksEnabled"]=function(self) local f = __F(self) return f.hyperlinksEnabled end,
["GetID"]=function(self) local f = __F(self) return f.id end,
["GetNumChildren"]=(function() return function(self)
  local n = 0
  for _ in __F(self).children:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetNumRegions"]=(function() return function(self)
  local n = 0
  for _ in __F(self).regions:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetPropagateKeyboardInput"]=function(self) local f = __F(self) return f.propagateKeyboardInput end,
["GetRegions"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).regions:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetResizeBounds"]=function(self) local f = __F(self) return f.minResizeWidth, f.minResizeHeight, f.maxResizeWidth, f.maxResizeHeight end,
["HasFixedFrameLevel"]=function(self) local f = __F(self) return f.hasFixedFrameLevel end,
["HasFixedFrameStrata"]=function(self) local f = __F(self) return f.hasFixedFrameStrata end,
["IsClampedToScreen"]=function(self) local f = __F(self) return f.isClampedToScreen end,
["IsMovable"]=function(self) local f = __F(self) return f.movable end,
["IsResizable"]=function(self) local f = __F(self) return f.resizable end,
["IsToplevel"]=function(self) local f = __F(self) return f.toplevel end,
["IsUserPlaced"]=function(self) local f = __F(self) return f.isUserPlaced end,
["SetAttributeNoHandler"]=(function() return function(self, name, value)
  __F(self).attributes[name] = value
end
 end)(),
["SetClampedToScreen"]=function(self, a0) local f = __F(self) f.isClampedToScreen = a0 end,
["SetDontSavePosition"]=function(self, a0) local f = __F(self) f.dontSavePosition = a0 end,
["SetFixedFrameLevel"]=function(self, a0) local f = __F(self) f.hasFixedFrameLevel = a0 end,
["SetFixedFrameStrata"]=function(self, a0) local f = __F(self) f.hasFixedFrameStrata = a0 end,
["SetFlattensRenderLayers"]=function(self, a0) local f = __F(self) f.flattensRenderLayers = a0 end,
["SetFrameLevel"]=(function() return function(self, level)
  __F(self).frameLevel = assert(tonumber(level), 'invalid level')
  for kid in __F(self).children:entries() do
    if not kid:HasFixedFrameLevel() then
      kid:SetFrameLevel(__F(self).frameLevel + 1)
    end
  end
end
 end)(),
["SetFrameStrata"]=function(self, a0) local f = __F(self) f.frameStrata = a0 end,
["SetHitRectInsets"]=function(self, a0, a1, a2, a3) local f = __F(self) f.hitLeft = a0 f.hitRight = a1 f.hitTop = a2 f.hitBottom = a3 end,
["SetHyperlinkPropagateToParent"]=function(self, a0) local f = __F(self) f.hyperlinkPropagateToParent = a0 end,
["SetHyperlinksEnabled"]=function(self, a0) local f = __F(self) f.hyperlinksEnabled = a0 end,
["SetID"]=function(self, a0) local f = __F(self) f.id = a0 end,
["SetMovable"]=function(self, a0) local f = __F(self) f.movable = a0 end,
["SetPropagateKeyboardInput"]=function(self, a0) local f = __F(self) f.propagateKeyboardInput = a0 end,
["SetResizable"]=function(self, a0) local f = __F(self) f.resizable = a0 end,
["SetResizeBounds"]=(function() return function(self, lw, lh, hw, hh)
  lw = assert(tonumber(lw))
  lh = assert(tonumber(lh))
  hw = tonumber(hw) or 0
  hh = tonumber(hh) or 0
  __F(self).minResizeWidth = lw
  __F(self).minResizeHeight = lh
  __F(self).maxResizeWidth = hw
  __F(self).maxResizeHeight = hh
end
 end)(),
["SetToplevel"]=function(self, a0) local f = __F(self) f.toplevel = a0 end,
["SetUserPlaced"]=function(self, a0) local f = __F(self) f.isUserPlaced = a0 end,
["Disable"]=(function() return function(self)
  self:SetButtonState('DISABLED')
end
 end)(),
["Enable"]=(function() return function(self)
  self:SetEnabled(true)
end
 end)(),
["GetButtonState"]=function(self) local f = __F(self) return f.buttonState end,
["GetDisabledFontObject"]=function(self) local f = __F(self) return f.disabledFontObject end,
["GetDisabledTexture"]=function(self) local f = __F(self) return f.disabledTexture end,
["GetFontString"]=function(self) local f = __F(self) return f.fontstring end,
["GetHighlightFontObject"]=function(self) local f = __F(self) return f.highlightFontObject end,
["GetHighlightTexture"]=function(self) local f = __F(self) return f.highlightTexture end,
["GetMotionScriptsWhileDisabled"]=function(self) local f = __F(self) return f.motionScriptsWhileDisabled end,
["GetNormalFontObject"]=function(self) local f = __F(self) return f.normalFontObject end,
["GetNormalTexture"]=function(self) local f = __F(self) return f.normalTexture end,
["GetPushedTextOffset"]=function(self) local f = __F(self) return f.pushedTextOffsetX, f.pushedTextOffsetY end,
["GetPushedTexture"]=function(self) local f = __F(self) return f.pushedTexture end,
["GetText"]=(function() return function(self)
  local fs = __F(self).fontstring
  return fs and fs:GetText()
end
 end)(),
["IsEnabled"]=(function() return function(self)
  return __F(self).buttonState ~= 'DISABLED'
end
 end)(),
["RegisterForClicks"]=(function() local validValues = (function()
  local buttons = {
    'Any',
    'LeftButton',
    'RightButton',
    'MiddleButton',
    'Button4',
    'Button5',
  }
  local directions = { 'Up', 'Down' }
  local v = {}
  for _, b in ipairs(buttons) do
    for _, d in ipairs(directions) do
      v[(b .. d):lower()] = true
    end
  end
  return v
end)()
return function(self, ...)
  table.wipe(__F(self).registeredClicks)
  for i = 1, select('#', ...) do
    local clickType = select(i, ...)
    assert(type(clickType) == 'string', 'expected string, got ' .. type(clickType))
    local ltype = clickType:lower()
    assert(validValues[ltype], 'invalid click registration type ' .. clickType)
    __F(self).registeredClicks[ltype] = true
  end
end
 end)(),
["SetButtonState"]=(function() local function setShown(t, v)
  return t and t:SetShown(v)
end
return function(self, state, locked)
  __F(self).buttonState = state
  __F(self).buttonLocked = locked
  setShown(__F(self).disabledTexture, state == 'DISABLED')
  setShown(__F(self).normalTexture, state == 'NORMAL')
  setShown(__F(self).pushedTexture, state == 'PUSHED')
end
 end)(),
["SetDisabledAtlas"]=(function() return function(self, atlas)
  if not __F(self).disabledTexture then
    self:SetDisabledTexture(self:CreateTexture())
  end
  __F(self).disabledTexture:SetAtlas(atlas)
end
 end)(),
["SetDisabledFontObject"]=function(self, a0) local f = __F(self) f.disabledFontObject = a0 end,
["SetDisabledTexture"]=function(self, tex, ...) local f = __F(self) local t if type(tex) == "table" then t = tex elseif tex ~= nil then t = f.disabledTexture or (self.CreateTexture and self:CreateTexture()) if t and t.SetTexture then t:SetTexture(tex) end end f.disabledTexture = t end,
["SetEnabled"]=(function() return function(self, value)
  value = not not value
  if value ~= self:IsEnabled() then
    self:SetButtonState(value and 'NORMAL' or 'DISABLED')
  end
end
 end)(),
["SetFormattedText"]=(function() return function(self, ...)
  return self:SetText(string.format(...))
end
 end)(),
["SetHighlightAtlas"]=(function() return function(self, atlas)
  if not __F(self).highlightTexture then
    self:SetHighlightTexture(self:CreateTexture())
  end
  __F(self).highlightTexture:SetAtlas(atlas)
end
 end)(),
["SetHighlightFontObject"]=function(self, a0) local f = __F(self) f.highlightFontObject = a0 end,
["SetHighlightTexture"]=function(self, tex, ...) local f = __F(self) local t if type(tex) == "table" then t = tex elseif tex ~= nil then t = f.highlightTexture or (self.CreateTexture and self:CreateTexture()) if t and t.SetTexture then t:SetTexture(tex) end end f.highlightTexture = t if t then pcall(function() t:SetDrawLayer('HIGHLIGHT') end) end end,
["SetMotionScriptsWhileDisabled"]=function(self, a0) local f = __F(self) f.motionScriptsWhileDisabled = a0 end,
["SetNormalAtlas"]=(function() return function(self, atlas)
  if not __F(self).normalTexture then
    self:SetNormalTexture(self:CreateTexture())
  end
  __F(self).normalTexture:SetAtlas(atlas)
end
 end)(),
["SetNormalFontObject"]=function(self, a0) local f = __F(self) f.normalFontObject = a0 end,
["SetNormalTexture"]=function(self, tex, ...) local f = __F(self) local t if type(tex) == "table" then t = tex elseif tex ~= nil then t = f.normalTexture or (self.CreateTexture and self:CreateTexture()) if t and t.SetTexture then t:SetTexture(tex) end end f.normalTexture = t end,
["SetPushedAtlas"]=(function() return function(self, atlas)
  if not __F(self).pushedTexture then
    self:SetPushedTexture(self:CreateTexture())
  end
  __F(self).pushedTexture:SetAtlas(atlas)
end
 end)(),
["SetPushedTextOffset"]=function(self, a0, a1) local f = __F(self) f.pushedTextOffsetX = a0 f.pushedTextOffsetY = a1 end,
["SetPushedTexture"]=function(self, tex, ...) local f = __F(self) local t if type(tex) == "table" then t = tex elseif tex ~= nil then t = f.pushedTexture or (self.CreateTexture and self:CreateTexture()) if t and t.SetTexture then t:SetTexture(tex) end end f.pushedTexture = t end,
["SetText"]=(function() return function(self, text)
  __F(self).fontstring = __F(self).fontstring or self:CreateFontString()
  __F(self).fontstring:SetText(text)
end
 end)(),
["GetChecked"]=function(self) local f = __F(self) return f.checked end,
["GetCheckedTexture"]=function(self) local f = __F(self) return f.checkedTexture end,
["GetDisabledCheckedTexture"]=function(self) local f = __F(self) return f.disabledCheckedTexture end,
["SetChecked"]=(function() return function(self, value)
  __F(self).checked = not not value
  if __F(self).checkedTexture then
    __F(self).checkedTexture:SetShown(__F(self).checked)
  end
end
 end)(),
["SetCheckedTexture"]=function(self, tex, ...) local f = __F(self) local t if type(tex) == "table" then t = tex elseif tex ~= nil then t = f.checkedTexture or (self.CreateTexture and self:CreateTexture()) if t and t.SetTexture then t:SetTexture(tex) end end f.checkedTexture = t end,
["SetDisabledCheckedTexture"]=function(self, tex, ...) local f = __F(self) local t if type(tex) == "table" then t = tex elseif tex ~= nil then t = f.disabledCheckedTexture or (self.CreateTexture and self:CreateTexture()) if t and t.SetTexture then t:SetTexture(tex) end end f.disabledCheckedTexture = t end}
INIT["Checkout"] = {["forbidden"]=false,["alpha"]=1,["scale"]=1,["shown"]=true,["collapsesLayout"]=false,["dirty"]=false,["explicitlyProtected"]=false,["height"]=0,["isIgnoringParentAlpha"]=false,["isIgnoringParentScale"]=false,["mouseClickEnabled"]=false,["mouseMotionEnabled"]=false,["mouseWheelEnabled"]=false,["valid"]=false,["width"]=0,["dontSavePosition"]=false,["flattensRenderLayers"]=false,["frameLevel"]=0,["frameStrata"]="MEDIUM",["hasFixedFrameLevel"]=false,["hasFixedFrameStrata"]=false,["hitBottom"]=0,["hitLeft"]=0,["hitRight"]=0,["hitTop"]=0,["hyperlinkPropagateToParent"]=false,["hyperlinksEnabled"]=false,["id"]=0,["isClampedToScreen"]=false,["isUserPlaced"]=false,["maxResizeHeight"]=0,["maxResizeWidth"]=0,["minResizeHeight"]=0,["minResizeWidth"]=0,["movable"]=false,["propagateKeyboardInput"]=false,["resizable"]=false,["toplevel"]=false}
OT["Checkout"] = {["GetAnimationGroups"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).animationGroups:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetAlpha"]=function(self) local f = __F(self) return f.alpha end,
["GetScale"]=function(self) local f = __F(self) return f.scale end,
["IsShown"]=function(self) local f = __F(self) return f.shown end,
["SetAlpha"]=(function() return function(self, alpha)
  __F(self).alpha = alpha < 0 and 0 or alpha > 1 and 1 or alpha
end
 end)(),
["SetScale"]=(function() return function(self, scale)
  if scale > 0 then
    __F(self).scale = scale
  end
end
 end)(),
["CollapsesLayout"]=function(self) local f = __F(self) return f.collapsesLayout end,
["EnableMouse"]=(function() return function(self, value)
  __F(self).mouseClickEnabled = not not value
  __F(self).mouseMotionEnabled = not not value
end
 end)(),
["EnableMouseWheel"]=function(self, a0) local f = __F(self) f.mouseWheelEnabled = a0 end,
["GetEffectiveScale"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentScale then
    return __F(self).scale
  else
    return __F(self).parent:GetEffectiveScale() * __F(self).scale
  end
end
 end)(),
["IsIgnoringParentAlpha"]=function(self) local f = __F(self) return f.isIgnoringParentAlpha end,
["IsIgnoringParentScale"]=function(self) local f = __F(self) return f.isIgnoringParentScale end,
["IsMouseClickEnabled"]=function(self) local f = __F(self) return f.mouseClickEnabled end,
["IsMouseEnabled"]=(function() return function(self)
  return __F(self).mouseClickEnabled and __F(self).mouseMotionEnabled
end
 end)(),
["IsMouseMotionEnabled"]=function(self) local f = __F(self) return f.mouseMotionEnabled end,
["IsMouseWheelEnabled"]=function(self) local f = __F(self) return f.mouseWheelEnabled end,
["IsProtected"]=(function() return function(self)
  -- TODO walk anchor hierarchy
  return __F(self).explicitlyProtected, __F(self).explicitlyProtected
end
 end)(),
["SetCollapsesLayout"]=function(self, a0) local f = __F(self) f.collapsesLayout = a0 end,
["SetIgnoreParentAlpha"]=function(self, a0) local f = __F(self) f.isIgnoringParentAlpha = a0 end,
["SetIgnoreParentScale"]=function(self, a0) local f = __F(self) f.isIgnoringParentScale = a0 end,
["SetMouseClickEnabled"]=function(self, a0) local f = __F(self) f.mouseClickEnabled = a0 end,
["SetMouseMotionEnabled"]=function(self, a0) local f = __F(self) f.mouseMotionEnabled = a0 end,
["DoesHyperlinkPropagateToParent"]=function(self) local f = __F(self) return f.hyperlinkPropagateToParent end,
["GetAttribute"]=(function() return function(self, arg1, arg2, ...)
  local attrs = __F(self).attributes
  if arg1 and not arg2 then
    return attrs[arg1]
  elseif not arg2 or select('#', ...) == 0 then
    local taint = _G.THETAINT and '\nLua Taint: ' .. _G.THETAINT or ''
    error('Arguments: ("name")' .. taint, 0)
  else
    arg1 = arg1 or ''
    local arg3 = (...) or ''
    local keys = {
      arg1 .. arg2 .. arg3,
      '*' .. arg2 .. arg3,
      arg1 .. arg2 .. '*',
      '*' .. arg2 .. '*',
      arg2,
    }
    for _, k in ipairs(keys) do
      if attrs[k] ~= nil then
        return attrs[k]
      end
    end
    return nil
  end
end
 end)(),
["GetChildren"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).children:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetDontSavePosition"]=function(self) local f = __F(self) return f.dontSavePosition end,
["GetEffectiveAlpha"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentAlpha then
    return __F(self).alpha
  else
    return __F(self).parent:GetEffectiveAlpha() * __F(self).alpha
  end
end
 end)(),
["GetFlattensRenderLayers"]=function(self) local f = __F(self) return f.flattensRenderLayers end,
["GetFrameLevel"]=function(self) local f = __F(self) return f.frameLevel end,
["GetFrameStrata"]=function(self) local f = __F(self) return f.frameStrata end,
["GetHitRectInsets"]=function(self) local f = __F(self) return f.hitLeft, f.hitRight, f.hitTop, f.hitBottom end,
["GetHyperlinksEnabled"]=function(self) local f = __F(self) return f.hyperlinksEnabled end,
["GetID"]=function(self) local f = __F(self) return f.id end,
["GetNumChildren"]=(function() return function(self)
  local n = 0
  for _ in __F(self).children:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetNumRegions"]=(function() return function(self)
  local n = 0
  for _ in __F(self).regions:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetPropagateKeyboardInput"]=function(self) local f = __F(self) return f.propagateKeyboardInput end,
["GetRegions"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).regions:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetResizeBounds"]=function(self) local f = __F(self) return f.minResizeWidth, f.minResizeHeight, f.maxResizeWidth, f.maxResizeHeight end,
["HasFixedFrameLevel"]=function(self) local f = __F(self) return f.hasFixedFrameLevel end,
["HasFixedFrameStrata"]=function(self) local f = __F(self) return f.hasFixedFrameStrata end,
["IsClampedToScreen"]=function(self) local f = __F(self) return f.isClampedToScreen end,
["IsMovable"]=function(self) local f = __F(self) return f.movable end,
["IsResizable"]=function(self) local f = __F(self) return f.resizable end,
["IsToplevel"]=function(self) local f = __F(self) return f.toplevel end,
["IsUserPlaced"]=function(self) local f = __F(self) return f.isUserPlaced end,
["SetAttributeNoHandler"]=(function() return function(self, name, value)
  __F(self).attributes[name] = value
end
 end)(),
["SetClampedToScreen"]=function(self, a0) local f = __F(self) f.isClampedToScreen = a0 end,
["SetDontSavePosition"]=function(self, a0) local f = __F(self) f.dontSavePosition = a0 end,
["SetFixedFrameLevel"]=function(self, a0) local f = __F(self) f.hasFixedFrameLevel = a0 end,
["SetFixedFrameStrata"]=function(self, a0) local f = __F(self) f.hasFixedFrameStrata = a0 end,
["SetFlattensRenderLayers"]=function(self, a0) local f = __F(self) f.flattensRenderLayers = a0 end,
["SetFrameLevel"]=(function() return function(self, level)
  __F(self).frameLevel = assert(tonumber(level), 'invalid level')
  for kid in __F(self).children:entries() do
    if not kid:HasFixedFrameLevel() then
      kid:SetFrameLevel(__F(self).frameLevel + 1)
    end
  end
end
 end)(),
["SetFrameStrata"]=function(self, a0) local f = __F(self) f.frameStrata = a0 end,
["SetHitRectInsets"]=function(self, a0, a1, a2, a3) local f = __F(self) f.hitLeft = a0 f.hitRight = a1 f.hitTop = a2 f.hitBottom = a3 end,
["SetHyperlinkPropagateToParent"]=function(self, a0) local f = __F(self) f.hyperlinkPropagateToParent = a0 end,
["SetHyperlinksEnabled"]=function(self, a0) local f = __F(self) f.hyperlinksEnabled = a0 end,
["SetID"]=function(self, a0) local f = __F(self) f.id = a0 end,
["SetMovable"]=function(self, a0) local f = __F(self) f.movable = a0 end,
["SetPropagateKeyboardInput"]=function(self, a0) local f = __F(self) f.propagateKeyboardInput = a0 end,
["SetResizable"]=function(self, a0) local f = __F(self) f.resizable = a0 end,
["SetResizeBounds"]=(function() return function(self, lw, lh, hw, hh)
  lw = assert(tonumber(lw))
  lh = assert(tonumber(lh))
  hw = tonumber(hw) or 0
  hh = tonumber(hh) or 0
  __F(self).minResizeWidth = lw
  __F(self).minResizeHeight = lh
  __F(self).maxResizeWidth = hw
  __F(self).maxResizeHeight = hh
end
 end)(),
["SetToplevel"]=function(self, a0) local f = __F(self) f.toplevel = a0 end,
["SetUserPlaced"]=function(self, a0) local f = __F(self) f.isUserPlaced = a0 end}
INIT["CinematicModel"] = {["forbidden"]=false,["alpha"]=1,["scale"]=1,["shown"]=true,["collapsesLayout"]=false,["dirty"]=false,["explicitlyProtected"]=false,["height"]=0,["isIgnoringParentAlpha"]=false,["isIgnoringParentScale"]=false,["mouseClickEnabled"]=false,["mouseMotionEnabled"]=false,["mouseWheelEnabled"]=false,["valid"]=false,["width"]=0,["dontSavePosition"]=false,["flattensRenderLayers"]=false,["frameLevel"]=0,["frameStrata"]="MEDIUM",["hasFixedFrameLevel"]=false,["hasFixedFrameStrata"]=false,["hitBottom"]=0,["hitLeft"]=0,["hitRight"]=0,["hitTop"]=0,["hyperlinkPropagateToParent"]=false,["hyperlinksEnabled"]=false,["id"]=0,["isClampedToScreen"]=false,["isUserPlaced"]=false,["maxResizeHeight"]=0,["maxResizeWidth"]=0,["minResizeHeight"]=0,["minResizeWidth"]=0,["movable"]=false,["propagateKeyboardInput"]=false,["resizable"]=false,["toplevel"]=false,["cameraDistance"]=0,["cameraFacing"]=0,["cameraRoll"]=0,["desaturation"]=0,["facing"]=0,["fogFar"]=1,["fogNear"]=0,["modelAlpha"]=1,["modelScale"]=1,["paused"]=false,["pitch"]=0,["roll"]=0,["shadowEffect"]=0,["doBlend"]=true,["keepModelOnHide"]=false}
OT["CinematicModel"] = {["GetAnimationGroups"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).animationGroups:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetAlpha"]=function(self) local f = __F(self) return f.alpha end,
["GetScale"]=function(self) local f = __F(self) return f.scale end,
["IsShown"]=function(self) local f = __F(self) return f.shown end,
["SetAlpha"]=(function() return function(self, alpha)
  __F(self).alpha = alpha < 0 and 0 or alpha > 1 and 1 or alpha
end
 end)(),
["SetScale"]=(function() return function(self, scale)
  if scale > 0 then
    __F(self).scale = scale
  end
end
 end)(),
["CollapsesLayout"]=function(self) local f = __F(self) return f.collapsesLayout end,
["EnableMouse"]=(function() return function(self, value)
  __F(self).mouseClickEnabled = not not value
  __F(self).mouseMotionEnabled = not not value
end
 end)(),
["EnableMouseWheel"]=function(self, a0) local f = __F(self) f.mouseWheelEnabled = a0 end,
["GetEffectiveScale"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentScale then
    return __F(self).scale
  else
    return __F(self).parent:GetEffectiveScale() * __F(self).scale
  end
end
 end)(),
["IsIgnoringParentAlpha"]=function(self) local f = __F(self) return f.isIgnoringParentAlpha end,
["IsIgnoringParentScale"]=function(self) local f = __F(self) return f.isIgnoringParentScale end,
["IsMouseClickEnabled"]=function(self) local f = __F(self) return f.mouseClickEnabled end,
["IsMouseEnabled"]=(function() return function(self)
  return __F(self).mouseClickEnabled and __F(self).mouseMotionEnabled
end
 end)(),
["IsMouseMotionEnabled"]=function(self) local f = __F(self) return f.mouseMotionEnabled end,
["IsMouseWheelEnabled"]=function(self) local f = __F(self) return f.mouseWheelEnabled end,
["IsProtected"]=(function() return function(self)
  -- TODO walk anchor hierarchy
  return __F(self).explicitlyProtected, __F(self).explicitlyProtected
end
 end)(),
["SetCollapsesLayout"]=function(self, a0) local f = __F(self) f.collapsesLayout = a0 end,
["SetIgnoreParentAlpha"]=function(self, a0) local f = __F(self) f.isIgnoringParentAlpha = a0 end,
["SetIgnoreParentScale"]=function(self, a0) local f = __F(self) f.isIgnoringParentScale = a0 end,
["SetMouseClickEnabled"]=function(self, a0) local f = __F(self) f.mouseClickEnabled = a0 end,
["SetMouseMotionEnabled"]=function(self, a0) local f = __F(self) f.mouseMotionEnabled = a0 end,
["DoesHyperlinkPropagateToParent"]=function(self) local f = __F(self) return f.hyperlinkPropagateToParent end,
["GetAttribute"]=(function() return function(self, arg1, arg2, ...)
  local attrs = __F(self).attributes
  if arg1 and not arg2 then
    return attrs[arg1]
  elseif not arg2 or select('#', ...) == 0 then
    local taint = _G.THETAINT and '\nLua Taint: ' .. _G.THETAINT or ''
    error('Arguments: ("name")' .. taint, 0)
  else
    arg1 = arg1 or ''
    local arg3 = (...) or ''
    local keys = {
      arg1 .. arg2 .. arg3,
      '*' .. arg2 .. arg3,
      arg1 .. arg2 .. '*',
      '*' .. arg2 .. '*',
      arg2,
    }
    for _, k in ipairs(keys) do
      if attrs[k] ~= nil then
        return attrs[k]
      end
    end
    return nil
  end
end
 end)(),
["GetChildren"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).children:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetDontSavePosition"]=function(self) local f = __F(self) return f.dontSavePosition end,
["GetEffectiveAlpha"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentAlpha then
    return __F(self).alpha
  else
    return __F(self).parent:GetEffectiveAlpha() * __F(self).alpha
  end
end
 end)(),
["GetFlattensRenderLayers"]=function(self) local f = __F(self) return f.flattensRenderLayers end,
["GetFrameLevel"]=function(self) local f = __F(self) return f.frameLevel end,
["GetFrameStrata"]=function(self) local f = __F(self) return f.frameStrata end,
["GetHitRectInsets"]=function(self) local f = __F(self) return f.hitLeft, f.hitRight, f.hitTop, f.hitBottom end,
["GetHyperlinksEnabled"]=function(self) local f = __F(self) return f.hyperlinksEnabled end,
["GetID"]=function(self) local f = __F(self) return f.id end,
["GetNumChildren"]=(function() return function(self)
  local n = 0
  for _ in __F(self).children:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetNumRegions"]=(function() return function(self)
  local n = 0
  for _ in __F(self).regions:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetPropagateKeyboardInput"]=function(self) local f = __F(self) return f.propagateKeyboardInput end,
["GetRegions"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).regions:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetResizeBounds"]=function(self) local f = __F(self) return f.minResizeWidth, f.minResizeHeight, f.maxResizeWidth, f.maxResizeHeight end,
["HasFixedFrameLevel"]=function(self) local f = __F(self) return f.hasFixedFrameLevel end,
["HasFixedFrameStrata"]=function(self) local f = __F(self) return f.hasFixedFrameStrata end,
["IsClampedToScreen"]=function(self) local f = __F(self) return f.isClampedToScreen end,
["IsMovable"]=function(self) local f = __F(self) return f.movable end,
["IsResizable"]=function(self) local f = __F(self) return f.resizable end,
["IsToplevel"]=function(self) local f = __F(self) return f.toplevel end,
["IsUserPlaced"]=function(self) local f = __F(self) return f.isUserPlaced end,
["SetAttributeNoHandler"]=(function() return function(self, name, value)
  __F(self).attributes[name] = value
end
 end)(),
["SetClampedToScreen"]=function(self, a0) local f = __F(self) f.isClampedToScreen = a0 end,
["SetDontSavePosition"]=function(self, a0) local f = __F(self) f.dontSavePosition = a0 end,
["SetFixedFrameLevel"]=function(self, a0) local f = __F(self) f.hasFixedFrameLevel = a0 end,
["SetFixedFrameStrata"]=function(self, a0) local f = __F(self) f.hasFixedFrameStrata = a0 end,
["SetFlattensRenderLayers"]=function(self, a0) local f = __F(self) f.flattensRenderLayers = a0 end,
["SetFrameLevel"]=(function() return function(self, level)
  __F(self).frameLevel = assert(tonumber(level), 'invalid level')
  for kid in __F(self).children:entries() do
    if not kid:HasFixedFrameLevel() then
      kid:SetFrameLevel(__F(self).frameLevel + 1)
    end
  end
end
 end)(),
["SetFrameStrata"]=function(self, a0) local f = __F(self) f.frameStrata = a0 end,
["SetHitRectInsets"]=function(self, a0, a1, a2, a3) local f = __F(self) f.hitLeft = a0 f.hitRight = a1 f.hitTop = a2 f.hitBottom = a3 end,
["SetHyperlinkPropagateToParent"]=function(self, a0) local f = __F(self) f.hyperlinkPropagateToParent = a0 end,
["SetHyperlinksEnabled"]=function(self, a0) local f = __F(self) f.hyperlinksEnabled = a0 end,
["SetID"]=function(self, a0) local f = __F(self) f.id = a0 end,
["SetMovable"]=function(self, a0) local f = __F(self) f.movable = a0 end,
["SetPropagateKeyboardInput"]=function(self, a0) local f = __F(self) f.propagateKeyboardInput = a0 end,
["SetResizable"]=function(self, a0) local f = __F(self) f.resizable = a0 end,
["SetResizeBounds"]=(function() return function(self, lw, lh, hw, hh)
  lw = assert(tonumber(lw))
  lh = assert(tonumber(lh))
  hw = tonumber(hw) or 0
  hh = tonumber(hh) or 0
  __F(self).minResizeWidth = lw
  __F(self).minResizeHeight = lh
  __F(self).maxResizeWidth = hw
  __F(self).maxResizeHeight = hh
end
 end)(),
["SetToplevel"]=function(self, a0) local f = __F(self) f.toplevel = a0 end,
["SetUserPlaced"]=function(self, a0) local f = __F(self) f.isUserPlaced = a0 end,
["GetCameraDistance"]=function(self) local f = __F(self) return f.cameraDistance end,
["GetCameraFacing"]=function(self) local f = __F(self) return f.cameraFacing end,
["GetCameraRoll"]=function(self) local f = __F(self) return f.cameraRoll end,
["GetDesaturation"]=function(self) local f = __F(self) return f.desaturation end,
["GetFacing"]=function(self) local f = __F(self) return f.facing end,
["GetFogFar"]=function(self) local f = __F(self) return f.fogFar end,
["GetFogNear"]=function(self) local f = __F(self) return f.fogNear end,
["GetModelAlpha"]=function(self) local f = __F(self) return f.modelAlpha end,
["GetModelScale"]=function(self) local f = __F(self) return f.modelScale end,
["GetPaused"]=function(self) local f = __F(self) return f.paused end,
["GetPitch"]=function(self) local f = __F(self) return f.pitch end,
["GetRoll"]=function(self) local f = __F(self) return f.roll end,
["GetShadowEffect"]=function(self) local f = __F(self) return f.shadowEffect end,
["SetCameraDistance"]=function(self, a0) local f = __F(self) f.cameraDistance = a0 end,
["SetCameraFacing"]=function(self, a0) local f = __F(self) f.cameraFacing = a0 end,
["SetCameraRoll"]=function(self, a0) local f = __F(self) f.cameraRoll = a0 end,
["SetDesaturation"]=function(self, a0) local f = __F(self) f.desaturation = a0 end,
["SetFacing"]=function(self, a0) local f = __F(self) f.facing = a0 end,
["SetFogFar"]=function(self, a0) local f = __F(self) f.fogFar = a0 end,
["SetFogNear"]=function(self, a0) local f = __F(self) f.fogNear = a0 end,
["SetModelAlpha"]=function(self, a0) local f = __F(self) f.modelAlpha = a0 end,
["SetModelScale"]=function(self, a0) local f = __F(self) f.modelScale = a0 end,
["SetPaused"]=function(self, a0) local f = __F(self) f.paused = a0 end,
["SetPitch"]=function(self, a0) local f = __F(self) f.pitch = a0 end,
["SetRoll"]=function(self, a0) local f = __F(self) f.roll = a0 end,
["SetShadowEffect"]=function(self, a0) local f = __F(self) f.shadowEffect = a0 end,
["GetDoBlend"]=function(self) local f = __F(self) return f.doBlend end,
["GetKeepModelOnHide"]=function(self) local f = __F(self) return f.keepModelOnHide end,
["SetDoBlend"]=function(self, a0) local f = __F(self) f.doBlend = a0 end,
["SetKeepModelOnHide"]=function(self, a0) local f = __F(self) f.keepModelOnHide = a0 end}
INIT["ColorSelect"] = {["forbidden"]=false,["alpha"]=1,["scale"]=1,["shown"]=true,["collapsesLayout"]=false,["dirty"]=false,["explicitlyProtected"]=false,["height"]=0,["isIgnoringParentAlpha"]=false,["isIgnoringParentScale"]=false,["mouseClickEnabled"]=false,["mouseMotionEnabled"]=false,["mouseWheelEnabled"]=false,["valid"]=false,["width"]=0,["dontSavePosition"]=false,["flattensRenderLayers"]=false,["frameLevel"]=0,["frameStrata"]="MEDIUM",["hasFixedFrameLevel"]=false,["hasFixedFrameStrata"]=false,["hitBottom"]=0,["hitLeft"]=0,["hitRight"]=0,["hitTop"]=0,["hyperlinkPropagateToParent"]=false,["hyperlinksEnabled"]=false,["id"]=0,["isClampedToScreen"]=false,["isUserPlaced"]=false,["maxResizeHeight"]=0,["maxResizeWidth"]=0,["minResizeHeight"]=0,["minResizeWidth"]=0,["movable"]=false,["propagateKeyboardInput"]=false,["resizable"]=false,["toplevel"]=false,["colorAlpha"]=1}
OT["ColorSelect"] = {["GetAnimationGroups"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).animationGroups:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetAlpha"]=function(self) local f = __F(self) return f.alpha end,
["GetScale"]=function(self) local f = __F(self) return f.scale end,
["IsShown"]=function(self) local f = __F(self) return f.shown end,
["SetAlpha"]=(function() return function(self, alpha)
  __F(self).alpha = alpha < 0 and 0 or alpha > 1 and 1 or alpha
end
 end)(),
["SetScale"]=(function() return function(self, scale)
  if scale > 0 then
    __F(self).scale = scale
  end
end
 end)(),
["CollapsesLayout"]=function(self) local f = __F(self) return f.collapsesLayout end,
["EnableMouse"]=(function() return function(self, value)
  __F(self).mouseClickEnabled = not not value
  __F(self).mouseMotionEnabled = not not value
end
 end)(),
["EnableMouseWheel"]=function(self, a0) local f = __F(self) f.mouseWheelEnabled = a0 end,
["GetEffectiveScale"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentScale then
    return __F(self).scale
  else
    return __F(self).parent:GetEffectiveScale() * __F(self).scale
  end
end
 end)(),
["IsIgnoringParentAlpha"]=function(self) local f = __F(self) return f.isIgnoringParentAlpha end,
["IsIgnoringParentScale"]=function(self) local f = __F(self) return f.isIgnoringParentScale end,
["IsMouseClickEnabled"]=function(self) local f = __F(self) return f.mouseClickEnabled end,
["IsMouseEnabled"]=(function() return function(self)
  return __F(self).mouseClickEnabled and __F(self).mouseMotionEnabled
end
 end)(),
["IsMouseMotionEnabled"]=function(self) local f = __F(self) return f.mouseMotionEnabled end,
["IsMouseWheelEnabled"]=function(self) local f = __F(self) return f.mouseWheelEnabled end,
["IsProtected"]=(function() return function(self)
  -- TODO walk anchor hierarchy
  return __F(self).explicitlyProtected, __F(self).explicitlyProtected
end
 end)(),
["SetCollapsesLayout"]=function(self, a0) local f = __F(self) f.collapsesLayout = a0 end,
["SetIgnoreParentAlpha"]=function(self, a0) local f = __F(self) f.isIgnoringParentAlpha = a0 end,
["SetIgnoreParentScale"]=function(self, a0) local f = __F(self) f.isIgnoringParentScale = a0 end,
["SetMouseClickEnabled"]=function(self, a0) local f = __F(self) f.mouseClickEnabled = a0 end,
["SetMouseMotionEnabled"]=function(self, a0) local f = __F(self) f.mouseMotionEnabled = a0 end,
["DoesHyperlinkPropagateToParent"]=function(self) local f = __F(self) return f.hyperlinkPropagateToParent end,
["GetAttribute"]=(function() return function(self, arg1, arg2, ...)
  local attrs = __F(self).attributes
  if arg1 and not arg2 then
    return attrs[arg1]
  elseif not arg2 or select('#', ...) == 0 then
    local taint = _G.THETAINT and '\nLua Taint: ' .. _G.THETAINT or ''
    error('Arguments: ("name")' .. taint, 0)
  else
    arg1 = arg1 or ''
    local arg3 = (...) or ''
    local keys = {
      arg1 .. arg2 .. arg3,
      '*' .. arg2 .. arg3,
      arg1 .. arg2 .. '*',
      '*' .. arg2 .. '*',
      arg2,
    }
    for _, k in ipairs(keys) do
      if attrs[k] ~= nil then
        return attrs[k]
      end
    end
    return nil
  end
end
 end)(),
["GetChildren"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).children:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetDontSavePosition"]=function(self) local f = __F(self) return f.dontSavePosition end,
["GetEffectiveAlpha"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentAlpha then
    return __F(self).alpha
  else
    return __F(self).parent:GetEffectiveAlpha() * __F(self).alpha
  end
end
 end)(),
["GetFlattensRenderLayers"]=function(self) local f = __F(self) return f.flattensRenderLayers end,
["GetFrameLevel"]=function(self) local f = __F(self) return f.frameLevel end,
["GetFrameStrata"]=function(self) local f = __F(self) return f.frameStrata end,
["GetHitRectInsets"]=function(self) local f = __F(self) return f.hitLeft, f.hitRight, f.hitTop, f.hitBottom end,
["GetHyperlinksEnabled"]=function(self) local f = __F(self) return f.hyperlinksEnabled end,
["GetID"]=function(self) local f = __F(self) return f.id end,
["GetNumChildren"]=(function() return function(self)
  local n = 0
  for _ in __F(self).children:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetNumRegions"]=(function() return function(self)
  local n = 0
  for _ in __F(self).regions:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetPropagateKeyboardInput"]=function(self) local f = __F(self) return f.propagateKeyboardInput end,
["GetRegions"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).regions:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetResizeBounds"]=function(self) local f = __F(self) return f.minResizeWidth, f.minResizeHeight, f.maxResizeWidth, f.maxResizeHeight end,
["HasFixedFrameLevel"]=function(self) local f = __F(self) return f.hasFixedFrameLevel end,
["HasFixedFrameStrata"]=function(self) local f = __F(self) return f.hasFixedFrameStrata end,
["IsClampedToScreen"]=function(self) local f = __F(self) return f.isClampedToScreen end,
["IsMovable"]=function(self) local f = __F(self) return f.movable end,
["IsResizable"]=function(self) local f = __F(self) return f.resizable end,
["IsToplevel"]=function(self) local f = __F(self) return f.toplevel end,
["IsUserPlaced"]=function(self) local f = __F(self) return f.isUserPlaced end,
["SetAttributeNoHandler"]=(function() return function(self, name, value)
  __F(self).attributes[name] = value
end
 end)(),
["SetClampedToScreen"]=function(self, a0) local f = __F(self) f.isClampedToScreen = a0 end,
["SetDontSavePosition"]=function(self, a0) local f = __F(self) f.dontSavePosition = a0 end,
["SetFixedFrameLevel"]=function(self, a0) local f = __F(self) f.hasFixedFrameLevel = a0 end,
["SetFixedFrameStrata"]=function(self, a0) local f = __F(self) f.hasFixedFrameStrata = a0 end,
["SetFlattensRenderLayers"]=function(self, a0) local f = __F(self) f.flattensRenderLayers = a0 end,
["SetFrameLevel"]=(function() return function(self, level)
  __F(self).frameLevel = assert(tonumber(level), 'invalid level')
  for kid in __F(self).children:entries() do
    if not kid:HasFixedFrameLevel() then
      kid:SetFrameLevel(__F(self).frameLevel + 1)
    end
  end
end
 end)(),
["SetFrameStrata"]=function(self, a0) local f = __F(self) f.frameStrata = a0 end,
["SetHitRectInsets"]=function(self, a0, a1, a2, a3) local f = __F(self) f.hitLeft = a0 f.hitRight = a1 f.hitTop = a2 f.hitBottom = a3 end,
["SetHyperlinkPropagateToParent"]=function(self, a0) local f = __F(self) f.hyperlinkPropagateToParent = a0 end,
["SetHyperlinksEnabled"]=function(self, a0) local f = __F(self) f.hyperlinksEnabled = a0 end,
["SetID"]=function(self, a0) local f = __F(self) f.id = a0 end,
["SetMovable"]=function(self, a0) local f = __F(self) f.movable = a0 end,
["SetPropagateKeyboardInput"]=function(self, a0) local f = __F(self) f.propagateKeyboardInput = a0 end,
["SetResizable"]=function(self, a0) local f = __F(self) f.resizable = a0 end,
["SetResizeBounds"]=(function() return function(self, lw, lh, hw, hh)
  lw = assert(tonumber(lw))
  lh = assert(tonumber(lh))
  hw = tonumber(hw) or 0
  hh = tonumber(hh) or 0
  __F(self).minResizeWidth = lw
  __F(self).minResizeHeight = lh
  __F(self).maxResizeWidth = hw
  __F(self).maxResizeHeight = hh
end
 end)(),
["SetToplevel"]=function(self, a0) local f = __F(self) f.toplevel = a0 end,
["SetUserPlaced"]=function(self, a0) local f = __F(self) f.isUserPlaced = a0 end,
["GetColorAlpha"]=function(self) local f = __F(self) return f.colorAlpha end,
["GetColorAlphaTexture"]=function(self) local f = __F(self) return f.colorAlphaTexture end,
["GetColorAlphaThumbTexture"]=function(self) local f = __F(self) return f.colorAlphaThumbTexture end,
["GetColorValueTexture"]=function(self) local f = __F(self) return f.colorValueTexture end,
["GetColorValueThumbTexture"]=function(self) local f = __F(self) return f.colorValueThumbTexture end,
["GetColorWheelTexture"]=function(self) local f = __F(self) return f.colorWheelTexture end,
["GetColorWheelThumbTexture"]=function(self) local f = __F(self) return f.colorWheelThumbTexture end,
["SetColorAlpha"]=function(self, a0) local f = __F(self) f.colorAlpha = a0 end,
["SetColorAlphaTexture"]=function(self, a0) local f = __F(self) f.colorAlphaTexture = a0 end,
["SetColorAlphaThumbTexture"]=function(self, tex, ...) local f = __F(self) local t if type(tex) == "table" then t = tex elseif tex ~= nil then t = f.colorAlphaThumbTexture or (self.CreateTexture and self:CreateTexture()) if t and t.SetTexture then t:SetTexture(tex) end end f.colorAlphaThumbTexture = t end,
["SetColorValueTexture"]=function(self, a0) local f = __F(self) f.colorValueTexture = a0 end,
["SetColorValueThumbTexture"]=function(self, tex, ...) local f = __F(self) local t if type(tex) == "table" then t = tex elseif tex ~= nil then t = f.colorValueThumbTexture or (self.CreateTexture and self:CreateTexture()) if t and t.SetTexture then t:SetTexture(tex) end end f.colorValueThumbTexture = t end,
["SetColorWheelTexture"]=function(self, a0) local f = __F(self) f.colorWheelTexture = a0 end,
["SetColorWheelThumbTexture"]=function(self, tex, ...) local f = __F(self) local t if type(tex) == "table" then t = tex elseif tex ~= nil then t = f.colorWheelThumbTexture or (self.CreateTexture and self:CreateTexture()) if t and t.SetTexture then t:SetTexture(tex) end end f.colorWheelThumbTexture = t end}
INIT["ControlPoint"] = {["forbidden"]=false,["offsetX"]=0,["offsetY"]=0,["order"]=99}
OT["ControlPoint"] = {["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetOffset"]=function(self) local f = __F(self) return f.offsetX, f.offsetY end,
["GetOrder"]=function(self) local f = __F(self) return f.order end,
["SetOffset"]=function(self, a0, a1) local f = __F(self) f.offsetX = a0 f.offsetY = a1 end,
["SetOrder"]=function(self, a0) local f = __F(self) f.order = a0 end}
INIT["Cooldown"] = {["forbidden"]=false,["alpha"]=1,["scale"]=1,["shown"]=true,["collapsesLayout"]=false,["dirty"]=false,["explicitlyProtected"]=false,["height"]=0,["isIgnoringParentAlpha"]=false,["isIgnoringParentScale"]=false,["mouseClickEnabled"]=false,["mouseMotionEnabled"]=false,["mouseWheelEnabled"]=false,["valid"]=false,["width"]=0,["dontSavePosition"]=false,["flattensRenderLayers"]=false,["frameLevel"]=0,["frameStrata"]="MEDIUM",["hasFixedFrameLevel"]=false,["hasFixedFrameStrata"]=false,["hitBottom"]=0,["hitLeft"]=0,["hitRight"]=0,["hitTop"]=0,["hyperlinkPropagateToParent"]=false,["hyperlinksEnabled"]=false,["id"]=0,["isClampedToScreen"]=false,["isUserPlaced"]=false,["maxResizeHeight"]=0,["maxResizeWidth"]=0,["minResizeHeight"]=0,["minResizeWidth"]=0,["movable"]=false,["propagateKeyboardInput"]=false,["resizable"]=false,["toplevel"]=false,["countdownAbbrevThreshold"]=120,["countdownMillisecondsThreshold"]=0,["drawBling"]=true,["drawEdge"]=true,["drawSwipe"]=true,["durationMillis"]=0,["edgeScale"]=1.4142135381699,["hideCountdownNumbers"]=false,["minimumCountdownDuration"]=2000,["reverse"]=false,["rotation"]=0,["startTimeMillis"]=0,["useAuraDisplayTime"]=false}
OT["Cooldown"] = {["GetAnimationGroups"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).animationGroups:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetAlpha"]=function(self) local f = __F(self) return f.alpha end,
["GetScale"]=function(self) local f = __F(self) return f.scale end,
["IsShown"]=function(self) local f = __F(self) return f.shown end,
["SetAlpha"]=(function() return function(self, alpha)
  __F(self).alpha = alpha < 0 and 0 or alpha > 1 and 1 or alpha
end
 end)(),
["SetScale"]=(function() return function(self, scale)
  if scale > 0 then
    __F(self).scale = scale
  end
end
 end)(),
["CollapsesLayout"]=function(self) local f = __F(self) return f.collapsesLayout end,
["EnableMouse"]=(function() return function(self, value)
  __F(self).mouseClickEnabled = not not value
  __F(self).mouseMotionEnabled = not not value
end
 end)(),
["EnableMouseWheel"]=function(self, a0) local f = __F(self) f.mouseWheelEnabled = a0 end,
["GetEffectiveScale"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentScale then
    return __F(self).scale
  else
    return __F(self).parent:GetEffectiveScale() * __F(self).scale
  end
end
 end)(),
["IsIgnoringParentAlpha"]=function(self) local f = __F(self) return f.isIgnoringParentAlpha end,
["IsIgnoringParentScale"]=function(self) local f = __F(self) return f.isIgnoringParentScale end,
["IsMouseClickEnabled"]=function(self) local f = __F(self) return f.mouseClickEnabled end,
["IsMouseEnabled"]=(function() return function(self)
  return __F(self).mouseClickEnabled and __F(self).mouseMotionEnabled
end
 end)(),
["IsMouseMotionEnabled"]=function(self) local f = __F(self) return f.mouseMotionEnabled end,
["IsMouseWheelEnabled"]=function(self) local f = __F(self) return f.mouseWheelEnabled end,
["IsProtected"]=(function() return function(self)
  -- TODO walk anchor hierarchy
  return __F(self).explicitlyProtected, __F(self).explicitlyProtected
end
 end)(),
["SetCollapsesLayout"]=function(self, a0) local f = __F(self) f.collapsesLayout = a0 end,
["SetIgnoreParentAlpha"]=function(self, a0) local f = __F(self) f.isIgnoringParentAlpha = a0 end,
["SetIgnoreParentScale"]=function(self, a0) local f = __F(self) f.isIgnoringParentScale = a0 end,
["SetMouseClickEnabled"]=function(self, a0) local f = __F(self) f.mouseClickEnabled = a0 end,
["SetMouseMotionEnabled"]=function(self, a0) local f = __F(self) f.mouseMotionEnabled = a0 end,
["DoesHyperlinkPropagateToParent"]=function(self) local f = __F(self) return f.hyperlinkPropagateToParent end,
["GetAttribute"]=(function() return function(self, arg1, arg2, ...)
  local attrs = __F(self).attributes
  if arg1 and not arg2 then
    return attrs[arg1]
  elseif not arg2 or select('#', ...) == 0 then
    local taint = _G.THETAINT and '\nLua Taint: ' .. _G.THETAINT or ''
    error('Arguments: ("name")' .. taint, 0)
  else
    arg1 = arg1 or ''
    local arg3 = (...) or ''
    local keys = {
      arg1 .. arg2 .. arg3,
      '*' .. arg2 .. arg3,
      arg1 .. arg2 .. '*',
      '*' .. arg2 .. '*',
      arg2,
    }
    for _, k in ipairs(keys) do
      if attrs[k] ~= nil then
        return attrs[k]
      end
    end
    return nil
  end
end
 end)(),
["GetChildren"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).children:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetDontSavePosition"]=function(self) local f = __F(self) return f.dontSavePosition end,
["GetEffectiveAlpha"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentAlpha then
    return __F(self).alpha
  else
    return __F(self).parent:GetEffectiveAlpha() * __F(self).alpha
  end
end
 end)(),
["GetFlattensRenderLayers"]=function(self) local f = __F(self) return f.flattensRenderLayers end,
["GetFrameLevel"]=function(self) local f = __F(self) return f.frameLevel end,
["GetFrameStrata"]=function(self) local f = __F(self) return f.frameStrata end,
["GetHitRectInsets"]=function(self) local f = __F(self) return f.hitLeft, f.hitRight, f.hitTop, f.hitBottom end,
["GetHyperlinksEnabled"]=function(self) local f = __F(self) return f.hyperlinksEnabled end,
["GetID"]=function(self) local f = __F(self) return f.id end,
["GetNumChildren"]=(function() return function(self)
  local n = 0
  for _ in __F(self).children:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetNumRegions"]=(function() return function(self)
  local n = 0
  for _ in __F(self).regions:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetPropagateKeyboardInput"]=function(self) local f = __F(self) return f.propagateKeyboardInput end,
["GetRegions"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).regions:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetResizeBounds"]=function(self) local f = __F(self) return f.minResizeWidth, f.minResizeHeight, f.maxResizeWidth, f.maxResizeHeight end,
["HasFixedFrameLevel"]=function(self) local f = __F(self) return f.hasFixedFrameLevel end,
["HasFixedFrameStrata"]=function(self) local f = __F(self) return f.hasFixedFrameStrata end,
["IsClampedToScreen"]=function(self) local f = __F(self) return f.isClampedToScreen end,
["IsMovable"]=function(self) local f = __F(self) return f.movable end,
["IsResizable"]=function(self) local f = __F(self) return f.resizable end,
["IsToplevel"]=function(self) local f = __F(self) return f.toplevel end,
["IsUserPlaced"]=function(self) local f = __F(self) return f.isUserPlaced end,
["SetAttributeNoHandler"]=(function() return function(self, name, value)
  __F(self).attributes[name] = value
end
 end)(),
["SetClampedToScreen"]=function(self, a0) local f = __F(self) f.isClampedToScreen = a0 end,
["SetDontSavePosition"]=function(self, a0) local f = __F(self) f.dontSavePosition = a0 end,
["SetFixedFrameLevel"]=function(self, a0) local f = __F(self) f.hasFixedFrameLevel = a0 end,
["SetFixedFrameStrata"]=function(self, a0) local f = __F(self) f.hasFixedFrameStrata = a0 end,
["SetFlattensRenderLayers"]=function(self, a0) local f = __F(self) f.flattensRenderLayers = a0 end,
["SetFrameLevel"]=(function() return function(self, level)
  __F(self).frameLevel = assert(tonumber(level), 'invalid level')
  for kid in __F(self).children:entries() do
    if not kid:HasFixedFrameLevel() then
      kid:SetFrameLevel(__F(self).frameLevel + 1)
    end
  end
end
 end)(),
["SetFrameStrata"]=function(self, a0) local f = __F(self) f.frameStrata = a0 end,
["SetHitRectInsets"]=function(self, a0, a1, a2, a3) local f = __F(self) f.hitLeft = a0 f.hitRight = a1 f.hitTop = a2 f.hitBottom = a3 end,
["SetHyperlinkPropagateToParent"]=function(self, a0) local f = __F(self) f.hyperlinkPropagateToParent = a0 end,
["SetHyperlinksEnabled"]=function(self, a0) local f = __F(self) f.hyperlinksEnabled = a0 end,
["SetID"]=function(self, a0) local f = __F(self) f.id = a0 end,
["SetMovable"]=function(self, a0) local f = __F(self) f.movable = a0 end,
["SetPropagateKeyboardInput"]=function(self, a0) local f = __F(self) f.propagateKeyboardInput = a0 end,
["SetResizable"]=function(self, a0) local f = __F(self) f.resizable = a0 end,
["SetResizeBounds"]=(function() return function(self, lw, lh, hw, hh)
  lw = assert(tonumber(lw))
  lh = assert(tonumber(lh))
  hw = tonumber(hw) or 0
  hh = tonumber(hh) or 0
  __F(self).minResizeWidth = lw
  __F(self).minResizeHeight = lh
  __F(self).maxResizeWidth = hw
  __F(self).maxResizeHeight = hh
end
 end)(),
["SetToplevel"]=function(self, a0) local f = __F(self) f.toplevel = a0 end,
["SetUserPlaced"]=function(self, a0) local f = __F(self) f.isUserPlaced = a0 end,
["GetCooldownTimes"]=function(self) local f = __F(self) return f.startTimeMillis, f.durationMillis end,
["GetCountdownAbbrevThreshold"]=function(self) local f = __F(self) return f.countdownAbbrevThreshold end,
["GetCountdownMillisecondsThreshold"]=function(self) local f = __F(self) return f.countdownMillisecondsThreshold end,
["GetDrawBling"]=function(self) local f = __F(self) return f.drawBling end,
["GetDrawEdge"]=function(self) local f = __F(self) return f.drawEdge end,
["GetDrawSwipe"]=function(self) local f = __F(self) return f.drawSwipe end,
["GetEdgeScale"]=function(self) local f = __F(self) return f.edgeScale end,
["GetHideCountdownNumbers"]=function(self) local f = __F(self) return f.hideCountdownNumbers end,
["GetMinimumCountdownDuration"]=function(self) local f = __F(self) return f.minimumCountdownDuration end,
["GetReverse"]=function(self) local f = __F(self) return f.reverse end,
["GetRotation"]=function(self) local f = __F(self) return f.rotation end,
["GetUseAuraDisplayTime"]=function(self) local f = __F(self) return f.useAuraDisplayTime end,
["SetCountdownAbbrevThreshold"]=function(self, a0) local f = __F(self) f.countdownAbbrevThreshold = a0 end,
["SetCountdownMillisecondsThreshold"]=function(self, a0) local f = __F(self) f.countdownMillisecondsThreshold = a0 end,
["SetDrawBling"]=function(self, a0) local f = __F(self) f.drawBling = a0 end,
["SetDrawEdge"]=function(self, a0) local f = __F(self) f.drawEdge = a0 end,
["SetDrawSwipe"]=function(self, a0) local f = __F(self) f.drawSwipe = a0 end,
["SetEdgeScale"]=function(self, a0) local f = __F(self) f.edgeScale = a0 end,
["SetHideCountdownNumbers"]=function(self, a0) local f = __F(self) f.hideCountdownNumbers = a0 end,
["SetMinimumCountdownDuration"]=function(self, a0) local f = __F(self) f.minimumCountdownDuration = a0 end,
["SetReverse"]=function(self, a0) local f = __F(self) f.reverse = a0 end,
["SetRotation"]=function(self, a0) local f = __F(self) f.rotation = a0 end,
["SetUseAuraDisplayTime"]=function(self, a0) local f = __F(self) f.useAuraDisplayTime = a0 end}
INIT["DressUpModel"] = {["forbidden"]=false,["alpha"]=1,["scale"]=1,["shown"]=true,["collapsesLayout"]=false,["dirty"]=false,["explicitlyProtected"]=false,["height"]=0,["isIgnoringParentAlpha"]=false,["isIgnoringParentScale"]=false,["mouseClickEnabled"]=false,["mouseMotionEnabled"]=false,["mouseWheelEnabled"]=false,["valid"]=false,["width"]=0,["dontSavePosition"]=false,["flattensRenderLayers"]=false,["frameLevel"]=0,["frameStrata"]="MEDIUM",["hasFixedFrameLevel"]=false,["hasFixedFrameStrata"]=false,["hitBottom"]=0,["hitLeft"]=0,["hitRight"]=0,["hitTop"]=0,["hyperlinkPropagateToParent"]=false,["hyperlinksEnabled"]=false,["id"]=0,["isClampedToScreen"]=false,["isUserPlaced"]=false,["maxResizeHeight"]=0,["maxResizeWidth"]=0,["minResizeHeight"]=0,["minResizeWidth"]=0,["movable"]=false,["propagateKeyboardInput"]=false,["resizable"]=false,["toplevel"]=false,["cameraDistance"]=0,["cameraFacing"]=0,["cameraRoll"]=0,["desaturation"]=0,["facing"]=0,["fogFar"]=1,["fogNear"]=0,["modelAlpha"]=1,["modelScale"]=1,["paused"]=false,["pitch"]=0,["roll"]=0,["shadowEffect"]=0,["doBlend"]=true,["keepModelOnHide"]=false,["autoDress"]=true,["obeyHideInTransmogFlag"]=false,["useTransmogChoices"]=false,["useTransmogSkin"]=false}
OT["DressUpModel"] = {["GetAnimationGroups"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).animationGroups:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetAlpha"]=function(self) local f = __F(self) return f.alpha end,
["GetScale"]=function(self) local f = __F(self) return f.scale end,
["IsShown"]=function(self) local f = __F(self) return f.shown end,
["SetAlpha"]=(function() return function(self, alpha)
  __F(self).alpha = alpha < 0 and 0 or alpha > 1 and 1 or alpha
end
 end)(),
["SetScale"]=(function() return function(self, scale)
  if scale > 0 then
    __F(self).scale = scale
  end
end
 end)(),
["CollapsesLayout"]=function(self) local f = __F(self) return f.collapsesLayout end,
["EnableMouse"]=(function() return function(self, value)
  __F(self).mouseClickEnabled = not not value
  __F(self).mouseMotionEnabled = not not value
end
 end)(),
["EnableMouseWheel"]=function(self, a0) local f = __F(self) f.mouseWheelEnabled = a0 end,
["GetEffectiveScale"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentScale then
    return __F(self).scale
  else
    return __F(self).parent:GetEffectiveScale() * __F(self).scale
  end
end
 end)(),
["IsIgnoringParentAlpha"]=function(self) local f = __F(self) return f.isIgnoringParentAlpha end,
["IsIgnoringParentScale"]=function(self) local f = __F(self) return f.isIgnoringParentScale end,
["IsMouseClickEnabled"]=function(self) local f = __F(self) return f.mouseClickEnabled end,
["IsMouseEnabled"]=(function() return function(self)
  return __F(self).mouseClickEnabled and __F(self).mouseMotionEnabled
end
 end)(),
["IsMouseMotionEnabled"]=function(self) local f = __F(self) return f.mouseMotionEnabled end,
["IsMouseWheelEnabled"]=function(self) local f = __F(self) return f.mouseWheelEnabled end,
["IsProtected"]=(function() return function(self)
  -- TODO walk anchor hierarchy
  return __F(self).explicitlyProtected, __F(self).explicitlyProtected
end
 end)(),
["SetCollapsesLayout"]=function(self, a0) local f = __F(self) f.collapsesLayout = a0 end,
["SetIgnoreParentAlpha"]=function(self, a0) local f = __F(self) f.isIgnoringParentAlpha = a0 end,
["SetIgnoreParentScale"]=function(self, a0) local f = __F(self) f.isIgnoringParentScale = a0 end,
["SetMouseClickEnabled"]=function(self, a0) local f = __F(self) f.mouseClickEnabled = a0 end,
["SetMouseMotionEnabled"]=function(self, a0) local f = __F(self) f.mouseMotionEnabled = a0 end,
["DoesHyperlinkPropagateToParent"]=function(self) local f = __F(self) return f.hyperlinkPropagateToParent end,
["GetAttribute"]=(function() return function(self, arg1, arg2, ...)
  local attrs = __F(self).attributes
  if arg1 and not arg2 then
    return attrs[arg1]
  elseif not arg2 or select('#', ...) == 0 then
    local taint = _G.THETAINT and '\nLua Taint: ' .. _G.THETAINT or ''
    error('Arguments: ("name")' .. taint, 0)
  else
    arg1 = arg1 or ''
    local arg3 = (...) or ''
    local keys = {
      arg1 .. arg2 .. arg3,
      '*' .. arg2 .. arg3,
      arg1 .. arg2 .. '*',
      '*' .. arg2 .. '*',
      arg2,
    }
    for _, k in ipairs(keys) do
      if attrs[k] ~= nil then
        return attrs[k]
      end
    end
    return nil
  end
end
 end)(),
["GetChildren"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).children:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetDontSavePosition"]=function(self) local f = __F(self) return f.dontSavePosition end,
["GetEffectiveAlpha"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentAlpha then
    return __F(self).alpha
  else
    return __F(self).parent:GetEffectiveAlpha() * __F(self).alpha
  end
end
 end)(),
["GetFlattensRenderLayers"]=function(self) local f = __F(self) return f.flattensRenderLayers end,
["GetFrameLevel"]=function(self) local f = __F(self) return f.frameLevel end,
["GetFrameStrata"]=function(self) local f = __F(self) return f.frameStrata end,
["GetHitRectInsets"]=function(self) local f = __F(self) return f.hitLeft, f.hitRight, f.hitTop, f.hitBottom end,
["GetHyperlinksEnabled"]=function(self) local f = __F(self) return f.hyperlinksEnabled end,
["GetID"]=function(self) local f = __F(self) return f.id end,
["GetNumChildren"]=(function() return function(self)
  local n = 0
  for _ in __F(self).children:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetNumRegions"]=(function() return function(self)
  local n = 0
  for _ in __F(self).regions:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetPropagateKeyboardInput"]=function(self) local f = __F(self) return f.propagateKeyboardInput end,
["GetRegions"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).regions:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetResizeBounds"]=function(self) local f = __F(self) return f.minResizeWidth, f.minResizeHeight, f.maxResizeWidth, f.maxResizeHeight end,
["HasFixedFrameLevel"]=function(self) local f = __F(self) return f.hasFixedFrameLevel end,
["HasFixedFrameStrata"]=function(self) local f = __F(self) return f.hasFixedFrameStrata end,
["IsClampedToScreen"]=function(self) local f = __F(self) return f.isClampedToScreen end,
["IsMovable"]=function(self) local f = __F(self) return f.movable end,
["IsResizable"]=function(self) local f = __F(self) return f.resizable end,
["IsToplevel"]=function(self) local f = __F(self) return f.toplevel end,
["IsUserPlaced"]=function(self) local f = __F(self) return f.isUserPlaced end,
["SetAttributeNoHandler"]=(function() return function(self, name, value)
  __F(self).attributes[name] = value
end
 end)(),
["SetClampedToScreen"]=function(self, a0) local f = __F(self) f.isClampedToScreen = a0 end,
["SetDontSavePosition"]=function(self, a0) local f = __F(self) f.dontSavePosition = a0 end,
["SetFixedFrameLevel"]=function(self, a0) local f = __F(self) f.hasFixedFrameLevel = a0 end,
["SetFixedFrameStrata"]=function(self, a0) local f = __F(self) f.hasFixedFrameStrata = a0 end,
["SetFlattensRenderLayers"]=function(self, a0) local f = __F(self) f.flattensRenderLayers = a0 end,
["SetFrameLevel"]=(function() return function(self, level)
  __F(self).frameLevel = assert(tonumber(level), 'invalid level')
  for kid in __F(self).children:entries() do
    if not kid:HasFixedFrameLevel() then
      kid:SetFrameLevel(__F(self).frameLevel + 1)
    end
  end
end
 end)(),
["SetFrameStrata"]=function(self, a0) local f = __F(self) f.frameStrata = a0 end,
["SetHitRectInsets"]=function(self, a0, a1, a2, a3) local f = __F(self) f.hitLeft = a0 f.hitRight = a1 f.hitTop = a2 f.hitBottom = a3 end,
["SetHyperlinkPropagateToParent"]=function(self, a0) local f = __F(self) f.hyperlinkPropagateToParent = a0 end,
["SetHyperlinksEnabled"]=function(self, a0) local f = __F(self) f.hyperlinksEnabled = a0 end,
["SetID"]=function(self, a0) local f = __F(self) f.id = a0 end,
["SetMovable"]=function(self, a0) local f = __F(self) f.movable = a0 end,
["SetPropagateKeyboardInput"]=function(self, a0) local f = __F(self) f.propagateKeyboardInput = a0 end,
["SetResizable"]=function(self, a0) local f = __F(self) f.resizable = a0 end,
["SetResizeBounds"]=(function() return function(self, lw, lh, hw, hh)
  lw = assert(tonumber(lw))
  lh = assert(tonumber(lh))
  hw = tonumber(hw) or 0
  hh = tonumber(hh) or 0
  __F(self).minResizeWidth = lw
  __F(self).minResizeHeight = lh
  __F(self).maxResizeWidth = hw
  __F(self).maxResizeHeight = hh
end
 end)(),
["SetToplevel"]=function(self, a0) local f = __F(self) f.toplevel = a0 end,
["SetUserPlaced"]=function(self, a0) local f = __F(self) f.isUserPlaced = a0 end,
["GetCameraDistance"]=function(self) local f = __F(self) return f.cameraDistance end,
["GetCameraFacing"]=function(self) local f = __F(self) return f.cameraFacing end,
["GetCameraRoll"]=function(self) local f = __F(self) return f.cameraRoll end,
["GetDesaturation"]=function(self) local f = __F(self) return f.desaturation end,
["GetFacing"]=function(self) local f = __F(self) return f.facing end,
["GetFogFar"]=function(self) local f = __F(self) return f.fogFar end,
["GetFogNear"]=function(self) local f = __F(self) return f.fogNear end,
["GetModelAlpha"]=function(self) local f = __F(self) return f.modelAlpha end,
["GetModelScale"]=function(self) local f = __F(self) return f.modelScale end,
["GetPaused"]=function(self) local f = __F(self) return f.paused end,
["GetPitch"]=function(self) local f = __F(self) return f.pitch end,
["GetRoll"]=function(self) local f = __F(self) return f.roll end,
["GetShadowEffect"]=function(self) local f = __F(self) return f.shadowEffect end,
["SetCameraDistance"]=function(self, a0) local f = __F(self) f.cameraDistance = a0 end,
["SetCameraFacing"]=function(self, a0) local f = __F(self) f.cameraFacing = a0 end,
["SetCameraRoll"]=function(self, a0) local f = __F(self) f.cameraRoll = a0 end,
["SetDesaturation"]=function(self, a0) local f = __F(self) f.desaturation = a0 end,
["SetFacing"]=function(self, a0) local f = __F(self) f.facing = a0 end,
["SetFogFar"]=function(self, a0) local f = __F(self) f.fogFar = a0 end,
["SetFogNear"]=function(self, a0) local f = __F(self) f.fogNear = a0 end,
["SetModelAlpha"]=function(self, a0) local f = __F(self) f.modelAlpha = a0 end,
["SetModelScale"]=function(self, a0) local f = __F(self) f.modelScale = a0 end,
["SetPaused"]=function(self, a0) local f = __F(self) f.paused = a0 end,
["SetPitch"]=function(self, a0) local f = __F(self) f.pitch = a0 end,
["SetRoll"]=function(self, a0) local f = __F(self) f.roll = a0 end,
["SetShadowEffect"]=function(self, a0) local f = __F(self) f.shadowEffect = a0 end,
["GetDoBlend"]=function(self) local f = __F(self) return f.doBlend end,
["GetKeepModelOnHide"]=function(self) local f = __F(self) return f.keepModelOnHide end,
["SetDoBlend"]=function(self, a0) local f = __F(self) f.doBlend = a0 end,
["SetKeepModelOnHide"]=function(self, a0) local f = __F(self) f.keepModelOnHide = a0 end,
["GetAutoDress"]=function(self) local f = __F(self) return f.autoDress end,
["GetObeyHideInTransmogFlag"]=function(self) local f = __F(self) return f.obeyHideInTransmogFlag end,
["GetUseTransmogChoices"]=function(self) local f = __F(self) return f.useTransmogChoices end,
["GetUseTransmogSkin"]=function(self) local f = __F(self) return f.useTransmogSkin end,
["SetAutoDress"]=function(self, a0) local f = __F(self) f.autoDress = a0 end,
["SetObeyHideInTransmogFlag"]=function(self, a0) local f = __F(self) f.obeyHideInTransmogFlag = a0 end,
["SetUseTransmogChoices"]=function(self, a0) local f = __F(self) f.useTransmogChoices = a0 end,
["SetUseTransmogSkin"]=function(self, a0) local f = __F(self) f.useTransmogSkin = a0 end}
INIT["EditBox"] = {["indentedWordWrap"]=false,["justifyh"]="CENTER",["justifyv"]="MIDDLE",["spacing"]=0,["forbidden"]=false,["alpha"]=1,["scale"]=1,["shown"]=true,["collapsesLayout"]=false,["dirty"]=false,["explicitlyProtected"]=false,["height"]=0,["isIgnoringParentAlpha"]=false,["isIgnoringParentScale"]=false,["mouseClickEnabled"]=false,["mouseMotionEnabled"]=false,["mouseWheelEnabled"]=false,["valid"]=false,["width"]=0,["dontSavePosition"]=false,["flattensRenderLayers"]=false,["frameLevel"]=0,["frameStrata"]="MEDIUM",["hasFixedFrameLevel"]=false,["hasFixedFrameStrata"]=false,["hitBottom"]=0,["hitLeft"]=0,["hitRight"]=0,["hitTop"]=0,["hyperlinkPropagateToParent"]=false,["hyperlinksEnabled"]=false,["id"]=0,["isClampedToScreen"]=false,["isUserPlaced"]=false,["maxResizeHeight"]=0,["maxResizeWidth"]=0,["minResizeHeight"]=0,["minResizeWidth"]=0,["movable"]=false,["propagateKeyboardInput"]=false,["resizable"]=false,["toplevel"]=false,["altArrowKeyMode"]=false,["blinkSpeed"]=0.5,["cursorPosition"]=0,["editboxText"]="",["enabled"]=true,["historyLines"]=0,["isAutoFocus"]=true,["isCountInvisibleLetters"]=false,["isMultiLine"]=false,["isSecureText"]=false,["maxBytes"]=0,["maxLetters"]=0,["visibleTextByteLimit"]=0}
OT["EditBox"] = {["GetIndentedWordWrap"]=function(self) local f = __F(self) return f.indentedWordWrap end,
["GetJustifyH"]=function(self) local f = __F(self) return f.justifyh end,
["GetJustifyV"]=function(self) local f = __F(self) return f.justifyv end,
["GetSpacing"]=function(self) local f = __F(self) return f.spacing end,
["SetIndentedWordWrap"]=function(self, a0) local f = __F(self) f.indentedWordWrap = a0 end,
["SetJustifyH"]=function(self, a0) local f = __F(self) f.justifyh = a0 end,
["SetJustifyV"]=function(self, a0) local f = __F(self) f.justifyv = a0 end,
["SetSpacing"]=function(self, a0) local f = __F(self) f.spacing = a0 end,
["GetAnimationGroups"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).animationGroups:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetAlpha"]=function(self) local f = __F(self) return f.alpha end,
["GetScale"]=function(self) local f = __F(self) return f.scale end,
["IsShown"]=function(self) local f = __F(self) return f.shown end,
["SetAlpha"]=(function() return function(self, alpha)
  __F(self).alpha = alpha < 0 and 0 or alpha > 1 and 1 or alpha
end
 end)(),
["SetScale"]=(function() return function(self, scale)
  if scale > 0 then
    __F(self).scale = scale
  end
end
 end)(),
["CollapsesLayout"]=function(self) local f = __F(self) return f.collapsesLayout end,
["EnableMouse"]=(function() return function(self, value)
  __F(self).mouseClickEnabled = not not value
  __F(self).mouseMotionEnabled = not not value
end
 end)(),
["EnableMouseWheel"]=function(self, a0) local f = __F(self) f.mouseWheelEnabled = a0 end,
["GetEffectiveScale"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentScale then
    return __F(self).scale
  else
    return __F(self).parent:GetEffectiveScale() * __F(self).scale
  end
end
 end)(),
["IsIgnoringParentAlpha"]=function(self) local f = __F(self) return f.isIgnoringParentAlpha end,
["IsIgnoringParentScale"]=function(self) local f = __F(self) return f.isIgnoringParentScale end,
["IsMouseClickEnabled"]=function(self) local f = __F(self) return f.mouseClickEnabled end,
["IsMouseEnabled"]=(function() return function(self)
  return __F(self).mouseClickEnabled and __F(self).mouseMotionEnabled
end
 end)(),
["IsMouseMotionEnabled"]=function(self) local f = __F(self) return f.mouseMotionEnabled end,
["IsMouseWheelEnabled"]=function(self) local f = __F(self) return f.mouseWheelEnabled end,
["IsProtected"]=(function() return function(self)
  -- TODO walk anchor hierarchy
  return __F(self).explicitlyProtected, __F(self).explicitlyProtected
end
 end)(),
["SetCollapsesLayout"]=function(self, a0) local f = __F(self) f.collapsesLayout = a0 end,
["SetIgnoreParentAlpha"]=function(self, a0) local f = __F(self) f.isIgnoringParentAlpha = a0 end,
["SetIgnoreParentScale"]=function(self, a0) local f = __F(self) f.isIgnoringParentScale = a0 end,
["SetMouseClickEnabled"]=function(self, a0) local f = __F(self) f.mouseClickEnabled = a0 end,
["SetMouseMotionEnabled"]=function(self, a0) local f = __F(self) f.mouseMotionEnabled = a0 end,
["DoesHyperlinkPropagateToParent"]=function(self) local f = __F(self) return f.hyperlinkPropagateToParent end,
["GetAttribute"]=(function() return function(self, arg1, arg2, ...)
  local attrs = __F(self).attributes
  if arg1 and not arg2 then
    return attrs[arg1]
  elseif not arg2 or select('#', ...) == 0 then
    local taint = _G.THETAINT and '\nLua Taint: ' .. _G.THETAINT or ''
    error('Arguments: ("name")' .. taint, 0)
  else
    arg1 = arg1 or ''
    local arg3 = (...) or ''
    local keys = {
      arg1 .. arg2 .. arg3,
      '*' .. arg2 .. arg3,
      arg1 .. arg2 .. '*',
      '*' .. arg2 .. '*',
      arg2,
    }
    for _, k in ipairs(keys) do
      if attrs[k] ~= nil then
        return attrs[k]
      end
    end
    return nil
  end
end
 end)(),
["GetChildren"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).children:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetDontSavePosition"]=function(self) local f = __F(self) return f.dontSavePosition end,
["GetEffectiveAlpha"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentAlpha then
    return __F(self).alpha
  else
    return __F(self).parent:GetEffectiveAlpha() * __F(self).alpha
  end
end
 end)(),
["GetFlattensRenderLayers"]=function(self) local f = __F(self) return f.flattensRenderLayers end,
["GetFrameLevel"]=function(self) local f = __F(self) return f.frameLevel end,
["GetFrameStrata"]=function(self) local f = __F(self) return f.frameStrata end,
["GetHitRectInsets"]=function(self) local f = __F(self) return f.hitLeft, f.hitRight, f.hitTop, f.hitBottom end,
["GetHyperlinksEnabled"]=function(self) local f = __F(self) return f.hyperlinksEnabled end,
["GetID"]=function(self) local f = __F(self) return f.id end,
["GetNumChildren"]=(function() return function(self)
  local n = 0
  for _ in __F(self).children:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetNumRegions"]=(function() return function(self)
  local n = 0
  for _ in __F(self).regions:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetPropagateKeyboardInput"]=function(self) local f = __F(self) return f.propagateKeyboardInput end,
["GetRegions"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).regions:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetResizeBounds"]=function(self) local f = __F(self) return f.minResizeWidth, f.minResizeHeight, f.maxResizeWidth, f.maxResizeHeight end,
["HasFixedFrameLevel"]=function(self) local f = __F(self) return f.hasFixedFrameLevel end,
["HasFixedFrameStrata"]=function(self) local f = __F(self) return f.hasFixedFrameStrata end,
["IsClampedToScreen"]=function(self) local f = __F(self) return f.isClampedToScreen end,
["IsMovable"]=function(self) local f = __F(self) return f.movable end,
["IsResizable"]=function(self) local f = __F(self) return f.resizable end,
["IsToplevel"]=function(self) local f = __F(self) return f.toplevel end,
["IsUserPlaced"]=function(self) local f = __F(self) return f.isUserPlaced end,
["SetAttributeNoHandler"]=(function() return function(self, name, value)
  __F(self).attributes[name] = value
end
 end)(),
["SetClampedToScreen"]=function(self, a0) local f = __F(self) f.isClampedToScreen = a0 end,
["SetDontSavePosition"]=function(self, a0) local f = __F(self) f.dontSavePosition = a0 end,
["SetFixedFrameLevel"]=function(self, a0) local f = __F(self) f.hasFixedFrameLevel = a0 end,
["SetFixedFrameStrata"]=function(self, a0) local f = __F(self) f.hasFixedFrameStrata = a0 end,
["SetFlattensRenderLayers"]=function(self, a0) local f = __F(self) f.flattensRenderLayers = a0 end,
["SetFrameLevel"]=(function() return function(self, level)
  __F(self).frameLevel = assert(tonumber(level), 'invalid level')
  for kid in __F(self).children:entries() do
    if not kid:HasFixedFrameLevel() then
      kid:SetFrameLevel(__F(self).frameLevel + 1)
    end
  end
end
 end)(),
["SetFrameStrata"]=function(self, a0) local f = __F(self) f.frameStrata = a0 end,
["SetHitRectInsets"]=function(self, a0, a1, a2, a3) local f = __F(self) f.hitLeft = a0 f.hitRight = a1 f.hitTop = a2 f.hitBottom = a3 end,
["SetHyperlinkPropagateToParent"]=function(self, a0) local f = __F(self) f.hyperlinkPropagateToParent = a0 end,
["SetHyperlinksEnabled"]=function(self, a0) local f = __F(self) f.hyperlinksEnabled = a0 end,
["SetID"]=function(self, a0) local f = __F(self) f.id = a0 end,
["SetMovable"]=function(self, a0) local f = __F(self) f.movable = a0 end,
["SetPropagateKeyboardInput"]=function(self, a0) local f = __F(self) f.propagateKeyboardInput = a0 end,
["SetResizable"]=function(self, a0) local f = __F(self) f.resizable = a0 end,
["SetResizeBounds"]=(function() return function(self, lw, lh, hw, hh)
  lw = assert(tonumber(lw))
  lh = assert(tonumber(lh))
  hw = tonumber(hw) or 0
  hh = tonumber(hh) or 0
  __F(self).minResizeWidth = lw
  __F(self).minResizeHeight = lh
  __F(self).maxResizeWidth = hw
  __F(self).maxResizeHeight = hh
end
 end)(),
["SetToplevel"]=function(self, a0) local f = __F(self) f.toplevel = a0 end,
["SetUserPlaced"]=function(self, a0) local f = __F(self) f.isUserPlaced = a0 end,
["Disable"]=(function() return function(self)
  __F(self).enabled = false
end
 end)(),
["Enable"]=(function() return function(self)
  __F(self).enabled = true
end
 end)(),
["GetAltArrowKeyMode"]=function(self) local f = __F(self) return f.altArrowKeyMode end,
["GetBlinkSpeed"]=function(self) local f = __F(self) return f.blinkSpeed end,
["GetCursorPosition"]=function(self) local f = __F(self) return f.cursorPosition end,
["GetHistoryLines"]=function(self) local f = __F(self) return f.historyLines end,
["GetMaxBytes"]=function(self) local f = __F(self) return f.maxBytes end,
["GetMaxLetters"]=function(self) local f = __F(self) return f.maxLetters end,
["GetText"]=function(self) local f = __F(self) return f.editboxText end,
["GetVisibleTextByteLimit"]=function(self) local f = __F(self) return f.visibleTextByteLimit end,
["Insert"]=(function() return function(self, text)
  __F(self).editboxText = __F(self).editboxText .. text
end
 end)(),
["IsAutoFocus"]=function(self) local f = __F(self) return f.isAutoFocus end,
["IsCountInvisibleLetters"]=function(self) local f = __F(self) return f.isCountInvisibleLetters end,
["IsEnabled"]=function(self) local f = __F(self) return f.enabled end,
["IsMultiLine"]=function(self) local f = __F(self) return f.isMultiLine end,
["IsSecureText"]=function(self) local f = __F(self) return f.isSecureText end,
["SetAltArrowKeyMode"]=function(self, a0) local f = __F(self) f.altArrowKeyMode = a0 end,
["SetAutoFocus"]=function(self, a0) local f = __F(self) f.isAutoFocus = a0 end,
["SetBlinkSpeed"]=function(self, a0) local f = __F(self) f.blinkSpeed = a0 end,
["SetCountInvisibleLetters"]=function(self, a0) local f = __F(self) f.isCountInvisibleLetters = a0 end,
["SetCursorPosition"]=function(self, a0) local f = __F(self) f.cursorPosition = a0 end,
["SetEnabled"]=function(self, a0) local f = __F(self) f.enabled = a0 end,
["SetHistoryLines"]=function(self, a0) local f = __F(self) f.historyLines = a0 end,
["SetMaxBytes"]=function(self, a0) local f = __F(self) f.maxBytes = a0 end,
["SetMaxLetters"]=function(self, a0) local f = __F(self) f.maxLetters = a0 end,
["SetMultiLine"]=function(self, a0) local f = __F(self) f.isMultiLine = a0 end,
["SetSecureText"]=function(self, a0) local f = __F(self) f.isSecureText = a0 end,
["SetText"]=function(self, a0) local f = __F(self) f.editboxText = a0 end,
["SetVisibleTextByteLimit"]=function(self, a0) local f = __F(self) f.visibleTextByteLimit = a0 end}
INIT["FlipBook"] = {["forbidden"]=false,["endDelay"]=0,["order"]=0,["smoothing"]="NONE",["smoothProgress"]=0,["startDelay"]=0,["flipBookColumns"]=0,["flipBookFrameHeight"]=0,["flipBookFrames"]=0,["flipBookFrameWidth"]=0,["flipBookRows"]=0}
OT["FlipBook"] = {["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetEndDelay"]=function(self) local f = __F(self) return f.endDelay end,
["GetOrder"]=function(self) local f = __F(self) return f.order end,
["GetRegionParent"]=(function() return function(self)
  return __F(self).parent.parent
end
 end)(),
["GetSmoothing"]=function(self) local f = __F(self) return f.smoothing end,
["GetSmoothProgress"]=function(self) local f = __F(self) return f.smoothProgress end,
["GetStartDelay"]=function(self) local f = __F(self) return f.startDelay end,
["GetTarget"]=(function() return function(self)
  -- TODO decouple from this default
  return __F(self).parent.parent
end
 end)(),
["SetOrder"]=function(self, a0) local f = __F(self) f.order = a0 end,
["SetSmoothing"]=function(self, a0) local f = __F(self) f.smoothing = a0 end,
["SetSmoothProgress"]=function(self, a0) local f = __F(self) f.smoothProgress = a0 end,
["GetFlipBookColumns"]=function(self) local f = __F(self) return f.flipBookColumns end,
["GetFlipBookFrameHeight"]=function(self) local f = __F(self) return f.flipBookFrameHeight end,
["GetFlipBookFrames"]=function(self) local f = __F(self) return f.flipBookFrames end,
["GetFlipBookFrameWidth"]=function(self) local f = __F(self) return f.flipBookFrameWidth end,
["GetFlipBookRows"]=function(self) local f = __F(self) return f.flipBookRows end,
["SetFlipBookColumns"]=function(self, a0) local f = __F(self) f.flipBookColumns = a0 end,
["SetFlipBookFrameHeight"]=function(self, a0) local f = __F(self) f.flipBookFrameHeight = a0 end,
["SetFlipBookFrames"]=function(self, a0) local f = __F(self) f.flipBookFrames = a0 end,
["SetFlipBookFrameWidth"]=function(self, a0) local f = __F(self) f.flipBookFrameWidth = a0 end,
["SetFlipBookRows"]=function(self, a0) local f = __F(self) f.flipBookRows = a0 end}
INIT["FogOfWarFrame"] = {["forbidden"]=false,["alpha"]=1,["scale"]=1,["shown"]=true,["collapsesLayout"]=false,["dirty"]=false,["explicitlyProtected"]=false,["height"]=0,["isIgnoringParentAlpha"]=false,["isIgnoringParentScale"]=false,["mouseClickEnabled"]=false,["mouseMotionEnabled"]=false,["mouseWheelEnabled"]=false,["valid"]=false,["width"]=0,["dontSavePosition"]=false,["flattensRenderLayers"]=false,["frameLevel"]=0,["frameStrata"]="MEDIUM",["hasFixedFrameLevel"]=false,["hasFixedFrameStrata"]=false,["hitBottom"]=0,["hitLeft"]=0,["hitRight"]=0,["hitTop"]=0,["hyperlinkPropagateToParent"]=false,["hyperlinksEnabled"]=false,["id"]=0,["isClampedToScreen"]=false,["isUserPlaced"]=false,["maxResizeHeight"]=0,["maxResizeWidth"]=0,["minResizeHeight"]=0,["minResizeWidth"]=0,["movable"]=false,["propagateKeyboardInput"]=false,["resizable"]=false,["toplevel"]=false,["maskScalar"]=1,["uiMapID"]=0}
OT["FogOfWarFrame"] = {["GetAnimationGroups"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).animationGroups:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetAlpha"]=function(self) local f = __F(self) return f.alpha end,
["GetScale"]=function(self) local f = __F(self) return f.scale end,
["IsShown"]=function(self) local f = __F(self) return f.shown end,
["SetAlpha"]=(function() return function(self, alpha)
  __F(self).alpha = alpha < 0 and 0 or alpha > 1 and 1 or alpha
end
 end)(),
["SetScale"]=(function() return function(self, scale)
  if scale > 0 then
    __F(self).scale = scale
  end
end
 end)(),
["CollapsesLayout"]=function(self) local f = __F(self) return f.collapsesLayout end,
["EnableMouse"]=(function() return function(self, value)
  __F(self).mouseClickEnabled = not not value
  __F(self).mouseMotionEnabled = not not value
end
 end)(),
["EnableMouseWheel"]=function(self, a0) local f = __F(self) f.mouseWheelEnabled = a0 end,
["GetEffectiveScale"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentScale then
    return __F(self).scale
  else
    return __F(self).parent:GetEffectiveScale() * __F(self).scale
  end
end
 end)(),
["IsIgnoringParentAlpha"]=function(self) local f = __F(self) return f.isIgnoringParentAlpha end,
["IsIgnoringParentScale"]=function(self) local f = __F(self) return f.isIgnoringParentScale end,
["IsMouseClickEnabled"]=function(self) local f = __F(self) return f.mouseClickEnabled end,
["IsMouseEnabled"]=(function() return function(self)
  return __F(self).mouseClickEnabled and __F(self).mouseMotionEnabled
end
 end)(),
["IsMouseMotionEnabled"]=function(self) local f = __F(self) return f.mouseMotionEnabled end,
["IsMouseWheelEnabled"]=function(self) local f = __F(self) return f.mouseWheelEnabled end,
["IsProtected"]=(function() return function(self)
  -- TODO walk anchor hierarchy
  return __F(self).explicitlyProtected, __F(self).explicitlyProtected
end
 end)(),
["SetCollapsesLayout"]=function(self, a0) local f = __F(self) f.collapsesLayout = a0 end,
["SetIgnoreParentAlpha"]=function(self, a0) local f = __F(self) f.isIgnoringParentAlpha = a0 end,
["SetIgnoreParentScale"]=function(self, a0) local f = __F(self) f.isIgnoringParentScale = a0 end,
["SetMouseClickEnabled"]=function(self, a0) local f = __F(self) f.mouseClickEnabled = a0 end,
["SetMouseMotionEnabled"]=function(self, a0) local f = __F(self) f.mouseMotionEnabled = a0 end,
["DoesHyperlinkPropagateToParent"]=function(self) local f = __F(self) return f.hyperlinkPropagateToParent end,
["GetAttribute"]=(function() return function(self, arg1, arg2, ...)
  local attrs = __F(self).attributes
  if arg1 and not arg2 then
    return attrs[arg1]
  elseif not arg2 or select('#', ...) == 0 then
    local taint = _G.THETAINT and '\nLua Taint: ' .. _G.THETAINT or ''
    error('Arguments: ("name")' .. taint, 0)
  else
    arg1 = arg1 or ''
    local arg3 = (...) or ''
    local keys = {
      arg1 .. arg2 .. arg3,
      '*' .. arg2 .. arg3,
      arg1 .. arg2 .. '*',
      '*' .. arg2 .. '*',
      arg2,
    }
    for _, k in ipairs(keys) do
      if attrs[k] ~= nil then
        return attrs[k]
      end
    end
    return nil
  end
end
 end)(),
["GetChildren"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).children:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetDontSavePosition"]=function(self) local f = __F(self) return f.dontSavePosition end,
["GetEffectiveAlpha"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentAlpha then
    return __F(self).alpha
  else
    return __F(self).parent:GetEffectiveAlpha() * __F(self).alpha
  end
end
 end)(),
["GetFlattensRenderLayers"]=function(self) local f = __F(self) return f.flattensRenderLayers end,
["GetFrameLevel"]=function(self) local f = __F(self) return f.frameLevel end,
["GetFrameStrata"]=function(self) local f = __F(self) return f.frameStrata end,
["GetHitRectInsets"]=function(self) local f = __F(self) return f.hitLeft, f.hitRight, f.hitTop, f.hitBottom end,
["GetHyperlinksEnabled"]=function(self) local f = __F(self) return f.hyperlinksEnabled end,
["GetID"]=function(self) local f = __F(self) return f.id end,
["GetNumChildren"]=(function() return function(self)
  local n = 0
  for _ in __F(self).children:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetNumRegions"]=(function() return function(self)
  local n = 0
  for _ in __F(self).regions:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetPropagateKeyboardInput"]=function(self) local f = __F(self) return f.propagateKeyboardInput end,
["GetRegions"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).regions:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetResizeBounds"]=function(self) local f = __F(self) return f.minResizeWidth, f.minResizeHeight, f.maxResizeWidth, f.maxResizeHeight end,
["HasFixedFrameLevel"]=function(self) local f = __F(self) return f.hasFixedFrameLevel end,
["HasFixedFrameStrata"]=function(self) local f = __F(self) return f.hasFixedFrameStrata end,
["IsClampedToScreen"]=function(self) local f = __F(self) return f.isClampedToScreen end,
["IsMovable"]=function(self) local f = __F(self) return f.movable end,
["IsResizable"]=function(self) local f = __F(self) return f.resizable end,
["IsToplevel"]=function(self) local f = __F(self) return f.toplevel end,
["IsUserPlaced"]=function(self) local f = __F(self) return f.isUserPlaced end,
["SetAttributeNoHandler"]=(function() return function(self, name, value)
  __F(self).attributes[name] = value
end
 end)(),
["SetClampedToScreen"]=function(self, a0) local f = __F(self) f.isClampedToScreen = a0 end,
["SetDontSavePosition"]=function(self, a0) local f = __F(self) f.dontSavePosition = a0 end,
["SetFixedFrameLevel"]=function(self, a0) local f = __F(self) f.hasFixedFrameLevel = a0 end,
["SetFixedFrameStrata"]=function(self, a0) local f = __F(self) f.hasFixedFrameStrata = a0 end,
["SetFlattensRenderLayers"]=function(self, a0) local f = __F(self) f.flattensRenderLayers = a0 end,
["SetFrameLevel"]=(function() return function(self, level)
  __F(self).frameLevel = assert(tonumber(level), 'invalid level')
  for kid in __F(self).children:entries() do
    if not kid:HasFixedFrameLevel() then
      kid:SetFrameLevel(__F(self).frameLevel + 1)
    end
  end
end
 end)(),
["SetFrameStrata"]=function(self, a0) local f = __F(self) f.frameStrata = a0 end,
["SetHitRectInsets"]=function(self, a0, a1, a2, a3) local f = __F(self) f.hitLeft = a0 f.hitRight = a1 f.hitTop = a2 f.hitBottom = a3 end,
["SetHyperlinkPropagateToParent"]=function(self, a0) local f = __F(self) f.hyperlinkPropagateToParent = a0 end,
["SetHyperlinksEnabled"]=function(self, a0) local f = __F(self) f.hyperlinksEnabled = a0 end,
["SetID"]=function(self, a0) local f = __F(self) f.id = a0 end,
["SetMovable"]=function(self, a0) local f = __F(self) f.movable = a0 end,
["SetPropagateKeyboardInput"]=function(self, a0) local f = __F(self) f.propagateKeyboardInput = a0 end,
["SetResizable"]=function(self, a0) local f = __F(self) f.resizable = a0 end,
["SetResizeBounds"]=(function() return function(self, lw, lh, hw, hh)
  lw = assert(tonumber(lw))
  lh = assert(tonumber(lh))
  hw = tonumber(hw) or 0
  hh = tonumber(hh) or 0
  __F(self).minResizeWidth = lw
  __F(self).minResizeHeight = lh
  __F(self).maxResizeWidth = hw
  __F(self).maxResizeHeight = hh
end
 end)(),
["SetToplevel"]=function(self, a0) local f = __F(self) f.toplevel = a0 end,
["SetUserPlaced"]=function(self, a0) local f = __F(self) f.isUserPlaced = a0 end,
["GetMaskScalar"]=function(self) local f = __F(self) return f.maskScalar end,
["GetUiMapID"]=function(self) local f = __F(self) return f.uiMapID end,
["SetMaskScalar"]=function(self, a0) local f = __F(self) f.maskScalar = a0 end,
["SetUiMapID"]=function(self, a0) local f = __F(self) f.uiMapID = a0 end}
INIT["Font"] = {["indentedWordWrap"]=false,["justifyh"]="CENTER",["justifyv"]="MIDDLE",["spacing"]=0,["forbidden"]=false,["alpha"]=1,["fontHeight"]=0}
OT["Font"] = {["GetIndentedWordWrap"]=function(self) local f = __F(self) return f.indentedWordWrap end,
["GetJustifyH"]=function(self) local f = __F(self) return f.justifyh end,
["GetJustifyV"]=function(self) local f = __F(self) return f.justifyv end,
["GetSpacing"]=function(self) local f = __F(self) return f.spacing end,
["SetIndentedWordWrap"]=function(self, a0) local f = __F(self) f.indentedWordWrap = a0 end,
["SetJustifyH"]=function(self, a0) local f = __F(self) f.justifyh = a0 end,
["SetJustifyV"]=function(self, a0) local f = __F(self) f.justifyv = a0 end,
["SetSpacing"]=function(self, a0) local f = __F(self) f.spacing = a0 end,
["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetAlpha"]=function(self) local f = __F(self) return f.alpha end,
["GetFontHeight"]=function(self) local f = __F(self) return f.fontHeight end,
["SetAlpha"]=function(self, a0) local f = __F(self) f.alpha = a0 end,
["SetFontHeight"]=function(self, a0) local f = __F(self) f.fontHeight = a0 end}
INIT["FontInstance"] = {["indentedWordWrap"]=false,["justifyh"]="CENTER",["justifyv"]="MIDDLE",["spacing"]=0}
OT["FontInstance"] = {["GetIndentedWordWrap"]=function(self) local f = __F(self) return f.indentedWordWrap end,
["GetJustifyH"]=function(self) local f = __F(self) return f.justifyh end,
["GetJustifyV"]=function(self) local f = __F(self) return f.justifyv end,
["GetSpacing"]=function(self) local f = __F(self) return f.spacing end,
["SetIndentedWordWrap"]=function(self, a0) local f = __F(self) f.indentedWordWrap = a0 end,
["SetJustifyH"]=function(self, a0) local f = __F(self) f.justifyh = a0 end,
["SetJustifyV"]=function(self, a0) local f = __F(self) f.justifyv = a0 end,
["SetSpacing"]=function(self, a0) local f = __F(self) f.spacing = a0 end}
INIT["FontString"] = {["indentedWordWrap"]=false,["justifyh"]="CENTER",["justifyv"]="MIDDLE",["spacing"]=0,["forbidden"]=false,["alpha"]=1,["scale"]=1,["shown"]=true,["collapsesLayout"]=false,["dirty"]=false,["explicitlyProtected"]=false,["height"]=0,["isIgnoringParentAlpha"]=false,["isIgnoringParentScale"]=false,["mouseClickEnabled"]=false,["mouseMotionEnabled"]=false,["mouseWheelEnabled"]=false,["valid"]=false,["width"]=0,["layer"]="ARTWORK",["sublevel"]=0,["vertexColorB"]=1,["vertexColorG"]=1,["vertexColorR"]=1,["maxLines"]=0,["rotation"]=0,["scaleAnimationMode"]=0,["smoothScaling"]=false,["textScale"]=1}
OT["FontString"] = {["GetAnimationGroups"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).animationGroups:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetIndentedWordWrap"]=function(self) local f = __F(self) return f.indentedWordWrap end,
["GetJustifyH"]=function(self) local f = __F(self) return f.justifyh end,
["GetJustifyV"]=function(self) local f = __F(self) return f.justifyv end,
["GetSpacing"]=function(self) local f = __F(self) return f.spacing end,
["SetIndentedWordWrap"]=function(self, a0) local f = __F(self) f.indentedWordWrap = a0 end,
["SetJustifyH"]=function(self, a0) local f = __F(self) f.justifyh = a0 end,
["SetJustifyV"]=function(self, a0) local f = __F(self) f.justifyv = a0 end,
["SetSpacing"]=function(self, a0) local f = __F(self) f.spacing = a0 end,
["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetAlpha"]=function(self) local f = __F(self) return f.alpha end,
["GetScale"]=function(self) local f = __F(self) return f.scale end,
["IsShown"]=function(self) local f = __F(self) return f.shown end,
["SetAlpha"]=(function() return function(self, alpha)
  __F(self).alpha = alpha < 0 and 0 or alpha > 1 and 1 or alpha
end
 end)(),
["SetScale"]=(function() return function(self, scale)
  if scale > 0 then
    __F(self).scale = scale
  end
end
 end)(),
["CollapsesLayout"]=function(self) local f = __F(self) return f.collapsesLayout end,
["EnableMouse"]=(function() return function(self, value)
  __F(self).mouseClickEnabled = not not value
  __F(self).mouseMotionEnabled = not not value
end
 end)(),
["EnableMouseWheel"]=function(self, a0) local f = __F(self) f.mouseWheelEnabled = a0 end,
["GetEffectiveScale"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentScale then
    return __F(self).scale
  else
    return __F(self).parent:GetEffectiveScale() * __F(self).scale
  end
end
 end)(),
["IsIgnoringParentAlpha"]=function(self) local f = __F(self) return f.isIgnoringParentAlpha end,
["IsIgnoringParentScale"]=function(self) local f = __F(self) return f.isIgnoringParentScale end,
["IsMouseClickEnabled"]=function(self) local f = __F(self) return f.mouseClickEnabled end,
["IsMouseEnabled"]=(function() return function(self)
  return __F(self).mouseClickEnabled and __F(self).mouseMotionEnabled
end
 end)(),
["IsMouseMotionEnabled"]=function(self) local f = __F(self) return f.mouseMotionEnabled end,
["IsMouseWheelEnabled"]=function(self) local f = __F(self) return f.mouseWheelEnabled end,
["IsProtected"]=(function() return function(self)
  -- TODO walk anchor hierarchy
  return __F(self).explicitlyProtected, __F(self).explicitlyProtected
end
 end)(),
["SetCollapsesLayout"]=function(self, a0) local f = __F(self) f.collapsesLayout = a0 end,
["SetIgnoreParentAlpha"]=function(self, a0) local f = __F(self) f.isIgnoringParentAlpha = a0 end,
["SetIgnoreParentScale"]=function(self, a0) local f = __F(self) f.isIgnoringParentScale = a0 end,
["SetMouseClickEnabled"]=function(self, a0) local f = __F(self) f.mouseClickEnabled = a0 end,
["SetMouseMotionEnabled"]=function(self, a0) local f = __F(self) f.mouseMotionEnabled = a0 end,
["GetDrawLayer"]=function(self) local f = __F(self) return f.layer, f.sublevel end,
["GetVertexColor"]=function(self) local f = __F(self) return f.vertexColorR, f.vertexColorG, f.vertexColorB, f.alpha end,
["SetDrawLayer"]=function(self, a0, a1) local f = __F(self) f.layer = a0 f.sublevel = a1 end,
["SetVertexColor"]=(function() return function(self, r, g, b, a)
  __F(self).vertexColorR = r
  __F(self).vertexColorG = g
  __F(self).vertexColorB = b
  __F(self).alpha = a or __F(self).alpha
end
 end)(),
["GetMaxLines"]=function(self) local f = __F(self) return f.maxLines end,
["GetRotation"]=function(self) local f = __F(self) return f.rotation end,
["GetScaleAnimationMode"]=function(self) local f = __F(self) return f.scaleAnimationMode end,
["GetSmoothScaling"]=function(self) local f = __F(self) return f.smoothScaling end,
["GetText"]=function(self) local f = __F(self) return f.text end,
["GetTextScale"]=function(self) local f = __F(self) return f.textScale end,
["SetMaxLines"]=function(self, a0) local f = __F(self) f.maxLines = a0 end,
["SetRotation"]=function(self, a0) local f = __F(self) f.rotation = a0 end,
["SetScaleAnimationMode"]=function(self, a0) local f = __F(self) f.scaleAnimationMode = a0 end,
["SetSmoothScaling"]=function(self, a0) local f = __F(self) f.smoothScaling = a0 end,
["SetText"]=(function() return function(self, text)
  if type(text) == 'number' then
    text = tostring(text)
  end
  __F(self).text = type(text) == 'string' and text or nil
end
 end)(),
["SetTextScale"]=function(self, a0) local f = __F(self) f.textScale = a0 end}
INIT["Frame"] = {["forbidden"]=false,["alpha"]=1,["scale"]=1,["shown"]=true,["collapsesLayout"]=false,["dirty"]=false,["explicitlyProtected"]=false,["height"]=0,["isIgnoringParentAlpha"]=false,["isIgnoringParentScale"]=false,["mouseClickEnabled"]=false,["mouseMotionEnabled"]=false,["mouseWheelEnabled"]=false,["valid"]=false,["width"]=0,["dontSavePosition"]=false,["flattensRenderLayers"]=false,["frameLevel"]=0,["frameStrata"]="MEDIUM",["hasFixedFrameLevel"]=false,["hasFixedFrameStrata"]=false,["hitBottom"]=0,["hitLeft"]=0,["hitRight"]=0,["hitTop"]=0,["hyperlinkPropagateToParent"]=false,["hyperlinksEnabled"]=false,["id"]=0,["isClampedToScreen"]=false,["isUserPlaced"]=false,["maxResizeHeight"]=0,["maxResizeWidth"]=0,["minResizeHeight"]=0,["minResizeWidth"]=0,["movable"]=false,["propagateKeyboardInput"]=false,["resizable"]=false,["toplevel"]=false}
OT["Frame"] = {["GetAnimationGroups"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).animationGroups:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetAlpha"]=function(self) local f = __F(self) return f.alpha end,
["GetScale"]=function(self) local f = __F(self) return f.scale end,
["IsShown"]=function(self) local f = __F(self) return f.shown end,
["SetAlpha"]=(function() return function(self, alpha)
  __F(self).alpha = alpha < 0 and 0 or alpha > 1 and 1 or alpha
end
 end)(),
["SetScale"]=(function() return function(self, scale)
  if scale > 0 then
    __F(self).scale = scale
  end
end
 end)(),
["CollapsesLayout"]=function(self) local f = __F(self) return f.collapsesLayout end,
["EnableMouse"]=(function() return function(self, value)
  __F(self).mouseClickEnabled = not not value
  __F(self).mouseMotionEnabled = not not value
end
 end)(),
["EnableMouseWheel"]=function(self, a0) local f = __F(self) f.mouseWheelEnabled = a0 end,
["GetEffectiveScale"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentScale then
    return __F(self).scale
  else
    return __F(self).parent:GetEffectiveScale() * __F(self).scale
  end
end
 end)(),
["IsIgnoringParentAlpha"]=function(self) local f = __F(self) return f.isIgnoringParentAlpha end,
["IsIgnoringParentScale"]=function(self) local f = __F(self) return f.isIgnoringParentScale end,
["IsMouseClickEnabled"]=function(self) local f = __F(self) return f.mouseClickEnabled end,
["IsMouseEnabled"]=(function() return function(self)
  return __F(self).mouseClickEnabled and __F(self).mouseMotionEnabled
end
 end)(),
["IsMouseMotionEnabled"]=function(self) local f = __F(self) return f.mouseMotionEnabled end,
["IsMouseWheelEnabled"]=function(self) local f = __F(self) return f.mouseWheelEnabled end,
["IsProtected"]=(function() return function(self)
  -- TODO walk anchor hierarchy
  return __F(self).explicitlyProtected, __F(self).explicitlyProtected
end
 end)(),
["SetCollapsesLayout"]=function(self, a0) local f = __F(self) f.collapsesLayout = a0 end,
["SetIgnoreParentAlpha"]=function(self, a0) local f = __F(self) f.isIgnoringParentAlpha = a0 end,
["SetIgnoreParentScale"]=function(self, a0) local f = __F(self) f.isIgnoringParentScale = a0 end,
["SetMouseClickEnabled"]=function(self, a0) local f = __F(self) f.mouseClickEnabled = a0 end,
["SetMouseMotionEnabled"]=function(self, a0) local f = __F(self) f.mouseMotionEnabled = a0 end,
["DoesHyperlinkPropagateToParent"]=function(self) local f = __F(self) return f.hyperlinkPropagateToParent end,
["GetAttribute"]=(function() return function(self, arg1, arg2, ...)
  local attrs = __F(self).attributes
  if arg1 and not arg2 then
    return attrs[arg1]
  elseif not arg2 or select('#', ...) == 0 then
    local taint = _G.THETAINT and '\nLua Taint: ' .. _G.THETAINT or ''
    error('Arguments: ("name")' .. taint, 0)
  else
    arg1 = arg1 or ''
    local arg3 = (...) or ''
    local keys = {
      arg1 .. arg2 .. arg3,
      '*' .. arg2 .. arg3,
      arg1 .. arg2 .. '*',
      '*' .. arg2 .. '*',
      arg2,
    }
    for _, k in ipairs(keys) do
      if attrs[k] ~= nil then
        return attrs[k]
      end
    end
    return nil
  end
end
 end)(),
["GetChildren"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).children:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetDontSavePosition"]=function(self) local f = __F(self) return f.dontSavePosition end,
["GetEffectiveAlpha"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentAlpha then
    return __F(self).alpha
  else
    return __F(self).parent:GetEffectiveAlpha() * __F(self).alpha
  end
end
 end)(),
["GetFlattensRenderLayers"]=function(self) local f = __F(self) return f.flattensRenderLayers end,
["GetFrameLevel"]=function(self) local f = __F(self) return f.frameLevel end,
["GetFrameStrata"]=function(self) local f = __F(self) return f.frameStrata end,
["GetHitRectInsets"]=function(self) local f = __F(self) return f.hitLeft, f.hitRight, f.hitTop, f.hitBottom end,
["GetHyperlinksEnabled"]=function(self) local f = __F(self) return f.hyperlinksEnabled end,
["GetID"]=function(self) local f = __F(self) return f.id end,
["GetNumChildren"]=(function() return function(self)
  local n = 0
  for _ in __F(self).children:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetNumRegions"]=(function() return function(self)
  local n = 0
  for _ in __F(self).regions:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetPropagateKeyboardInput"]=function(self) local f = __F(self) return f.propagateKeyboardInput end,
["GetRegions"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).regions:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetResizeBounds"]=function(self) local f = __F(self) return f.minResizeWidth, f.minResizeHeight, f.maxResizeWidth, f.maxResizeHeight end,
["HasFixedFrameLevel"]=function(self) local f = __F(self) return f.hasFixedFrameLevel end,
["HasFixedFrameStrata"]=function(self) local f = __F(self) return f.hasFixedFrameStrata end,
["IsClampedToScreen"]=function(self) local f = __F(self) return f.isClampedToScreen end,
["IsMovable"]=function(self) local f = __F(self) return f.movable end,
["IsResizable"]=function(self) local f = __F(self) return f.resizable end,
["IsToplevel"]=function(self) local f = __F(self) return f.toplevel end,
["IsUserPlaced"]=function(self) local f = __F(self) return f.isUserPlaced end,
["SetAttributeNoHandler"]=(function() return function(self, name, value)
  __F(self).attributes[name] = value
end
 end)(),
["SetClampedToScreen"]=function(self, a0) local f = __F(self) f.isClampedToScreen = a0 end,
["SetDontSavePosition"]=function(self, a0) local f = __F(self) f.dontSavePosition = a0 end,
["SetFixedFrameLevel"]=function(self, a0) local f = __F(self) f.hasFixedFrameLevel = a0 end,
["SetFixedFrameStrata"]=function(self, a0) local f = __F(self) f.hasFixedFrameStrata = a0 end,
["SetFlattensRenderLayers"]=function(self, a0) local f = __F(self) f.flattensRenderLayers = a0 end,
["SetFrameLevel"]=(function() return function(self, level)
  __F(self).frameLevel = assert(tonumber(level), 'invalid level')
  for kid in __F(self).children:entries() do
    if not kid:HasFixedFrameLevel() then
      kid:SetFrameLevel(__F(self).frameLevel + 1)
    end
  end
end
 end)(),
["SetFrameStrata"]=function(self, a0) local f = __F(self) f.frameStrata = a0 end,
["SetHitRectInsets"]=function(self, a0, a1, a2, a3) local f = __F(self) f.hitLeft = a0 f.hitRight = a1 f.hitTop = a2 f.hitBottom = a3 end,
["SetHyperlinkPropagateToParent"]=function(self, a0) local f = __F(self) f.hyperlinkPropagateToParent = a0 end,
["SetHyperlinksEnabled"]=function(self, a0) local f = __F(self) f.hyperlinksEnabled = a0 end,
["SetID"]=function(self, a0) local f = __F(self) f.id = a0 end,
["SetMovable"]=function(self, a0) local f = __F(self) f.movable = a0 end,
["SetPropagateKeyboardInput"]=function(self, a0) local f = __F(self) f.propagateKeyboardInput = a0 end,
["SetResizable"]=function(self, a0) local f = __F(self) f.resizable = a0 end,
["SetResizeBounds"]=(function() return function(self, lw, lh, hw, hh)
  lw = assert(tonumber(lw))
  lh = assert(tonumber(lh))
  hw = tonumber(hw) or 0
  hh = tonumber(hh) or 0
  __F(self).minResizeWidth = lw
  __F(self).minResizeHeight = lh
  __F(self).maxResizeWidth = hw
  __F(self).maxResizeHeight = hh
end
 end)(),
["SetToplevel"]=function(self, a0) local f = __F(self) f.toplevel = a0 end,
["SetUserPlaced"]=function(self, a0) local f = __F(self) f.isUserPlaced = a0 end}
INIT["GameTooltip"] = {["forbidden"]=false,["alpha"]=1,["scale"]=1,["shown"]=true,["collapsesLayout"]=false,["dirty"]=false,["explicitlyProtected"]=false,["height"]=0,["isIgnoringParentAlpha"]=false,["isIgnoringParentScale"]=false,["mouseClickEnabled"]=false,["mouseMotionEnabled"]=false,["mouseWheelEnabled"]=false,["valid"]=false,["width"]=0,["dontSavePosition"]=false,["flattensRenderLayers"]=false,["frameLevel"]=0,["frameStrata"]="MEDIUM",["hasFixedFrameLevel"]=false,["hasFixedFrameStrata"]=false,["hitBottom"]=0,["hitLeft"]=0,["hitRight"]=0,["hitTop"]=0,["hyperlinkPropagateToParent"]=false,["hyperlinksEnabled"]=false,["id"]=0,["isClampedToScreen"]=false,["isUserPlaced"]=false,["maxResizeHeight"]=0,["maxResizeWidth"]=0,["minResizeHeight"]=0,["minResizeWidth"]=0,["movable"]=false,["propagateKeyboardInput"]=false,["resizable"]=false,["toplevel"]=false,["tooltipAnchorType"]="ANCHOR_NONE",["tooltipLines"]=0}
OT["GameTooltip"] = {["GetAnimationGroups"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).animationGroups:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetAlpha"]=function(self) local f = __F(self) return f.alpha end,
["GetScale"]=function(self) local f = __F(self) return f.scale end,
["IsShown"]=function(self) local f = __F(self) return f.shown end,
["SetAlpha"]=(function() return function(self, alpha)
  __F(self).alpha = alpha < 0 and 0 or alpha > 1 and 1 or alpha
end
 end)(),
["SetScale"]=(function() return function(self, scale)
  if scale > 0 then
    __F(self).scale = scale
  end
end
 end)(),
["CollapsesLayout"]=function(self) local f = __F(self) return f.collapsesLayout end,
["EnableMouse"]=(function() return function(self, value)
  __F(self).mouseClickEnabled = not not value
  __F(self).mouseMotionEnabled = not not value
end
 end)(),
["EnableMouseWheel"]=function(self, a0) local f = __F(self) f.mouseWheelEnabled = a0 end,
["GetEffectiveScale"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentScale then
    return __F(self).scale
  else
    return __F(self).parent:GetEffectiveScale() * __F(self).scale
  end
end
 end)(),
["IsIgnoringParentAlpha"]=function(self) local f = __F(self) return f.isIgnoringParentAlpha end,
["IsIgnoringParentScale"]=function(self) local f = __F(self) return f.isIgnoringParentScale end,
["IsMouseClickEnabled"]=function(self) local f = __F(self) return f.mouseClickEnabled end,
["IsMouseEnabled"]=(function() return function(self)
  return __F(self).mouseClickEnabled and __F(self).mouseMotionEnabled
end
 end)(),
["IsMouseMotionEnabled"]=function(self) local f = __F(self) return f.mouseMotionEnabled end,
["IsMouseWheelEnabled"]=function(self) local f = __F(self) return f.mouseWheelEnabled end,
["IsProtected"]=(function() return function(self)
  -- TODO walk anchor hierarchy
  return __F(self).explicitlyProtected, __F(self).explicitlyProtected
end
 end)(),
["SetCollapsesLayout"]=function(self, a0) local f = __F(self) f.collapsesLayout = a0 end,
["SetIgnoreParentAlpha"]=function(self, a0) local f = __F(self) f.isIgnoringParentAlpha = a0 end,
["SetIgnoreParentScale"]=function(self, a0) local f = __F(self) f.isIgnoringParentScale = a0 end,
["SetMouseClickEnabled"]=function(self, a0) local f = __F(self) f.mouseClickEnabled = a0 end,
["SetMouseMotionEnabled"]=function(self, a0) local f = __F(self) f.mouseMotionEnabled = a0 end,
["DoesHyperlinkPropagateToParent"]=function(self) local f = __F(self) return f.hyperlinkPropagateToParent end,
["GetAttribute"]=(function() return function(self, arg1, arg2, ...)
  local attrs = __F(self).attributes
  if arg1 and not arg2 then
    return attrs[arg1]
  elseif not arg2 or select('#', ...) == 0 then
    local taint = _G.THETAINT and '\nLua Taint: ' .. _G.THETAINT or ''
    error('Arguments: ("name")' .. taint, 0)
  else
    arg1 = arg1 or ''
    local arg3 = (...) or ''
    local keys = {
      arg1 .. arg2 .. arg3,
      '*' .. arg2 .. arg3,
      arg1 .. arg2 .. '*',
      '*' .. arg2 .. '*',
      arg2,
    }
    for _, k in ipairs(keys) do
      if attrs[k] ~= nil then
        return attrs[k]
      end
    end
    return nil
  end
end
 end)(),
["GetChildren"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).children:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetDontSavePosition"]=function(self) local f = __F(self) return f.dontSavePosition end,
["GetEffectiveAlpha"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentAlpha then
    return __F(self).alpha
  else
    return __F(self).parent:GetEffectiveAlpha() * __F(self).alpha
  end
end
 end)(),
["GetFlattensRenderLayers"]=function(self) local f = __F(self) return f.flattensRenderLayers end,
["GetFrameLevel"]=function(self) local f = __F(self) return f.frameLevel end,
["GetFrameStrata"]=function(self) local f = __F(self) return f.frameStrata end,
["GetHitRectInsets"]=function(self) local f = __F(self) return f.hitLeft, f.hitRight, f.hitTop, f.hitBottom end,
["GetHyperlinksEnabled"]=function(self) local f = __F(self) return f.hyperlinksEnabled end,
["GetID"]=function(self) local f = __F(self) return f.id end,
["GetNumChildren"]=(function() return function(self)
  local n = 0
  for _ in __F(self).children:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetNumRegions"]=(function() return function(self)
  local n = 0
  for _ in __F(self).regions:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetPropagateKeyboardInput"]=function(self) local f = __F(self) return f.propagateKeyboardInput end,
["GetRegions"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).regions:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetResizeBounds"]=function(self) local f = __F(self) return f.minResizeWidth, f.minResizeHeight, f.maxResizeWidth, f.maxResizeHeight end,
["HasFixedFrameLevel"]=function(self) local f = __F(self) return f.hasFixedFrameLevel end,
["HasFixedFrameStrata"]=function(self) local f = __F(self) return f.hasFixedFrameStrata end,
["IsClampedToScreen"]=function(self) local f = __F(self) return f.isClampedToScreen end,
["IsMovable"]=function(self) local f = __F(self) return f.movable end,
["IsResizable"]=function(self) local f = __F(self) return f.resizable end,
["IsToplevel"]=function(self) local f = __F(self) return f.toplevel end,
["IsUserPlaced"]=function(self) local f = __F(self) return f.isUserPlaced end,
["SetAttributeNoHandler"]=(function() return function(self, name, value)
  __F(self).attributes[name] = value
end
 end)(),
["SetClampedToScreen"]=function(self, a0) local f = __F(self) f.isClampedToScreen = a0 end,
["SetDontSavePosition"]=function(self, a0) local f = __F(self) f.dontSavePosition = a0 end,
["SetFixedFrameLevel"]=function(self, a0) local f = __F(self) f.hasFixedFrameLevel = a0 end,
["SetFixedFrameStrata"]=function(self, a0) local f = __F(self) f.hasFixedFrameStrata = a0 end,
["SetFlattensRenderLayers"]=function(self, a0) local f = __F(self) f.flattensRenderLayers = a0 end,
["SetFrameLevel"]=(function() return function(self, level)
  __F(self).frameLevel = assert(tonumber(level), 'invalid level')
  for kid in __F(self).children:entries() do
    if not kid:HasFixedFrameLevel() then
      kid:SetFrameLevel(__F(self).frameLevel + 1)
    end
  end
end
 end)(),
["SetFrameStrata"]=function(self, a0) local f = __F(self) f.frameStrata = a0 end,
["SetHitRectInsets"]=function(self, a0, a1, a2, a3) local f = __F(self) f.hitLeft = a0 f.hitRight = a1 f.hitTop = a2 f.hitBottom = a3 end,
["SetHyperlinkPropagateToParent"]=function(self, a0) local f = __F(self) f.hyperlinkPropagateToParent = a0 end,
["SetHyperlinksEnabled"]=function(self, a0) local f = __F(self) f.hyperlinksEnabled = a0 end,
["SetID"]=function(self, a0) local f = __F(self) f.id = a0 end,
["SetMovable"]=function(self, a0) local f = __F(self) f.movable = a0 end,
["SetPropagateKeyboardInput"]=function(self, a0) local f = __F(self) f.propagateKeyboardInput = a0 end,
["SetResizable"]=function(self, a0) local f = __F(self) f.resizable = a0 end,
["SetResizeBounds"]=(function() return function(self, lw, lh, hw, hh)
  lw = assert(tonumber(lw))
  lh = assert(tonumber(lh))
  hw = tonumber(hw) or 0
  hh = tonumber(hh) or 0
  __F(self).minResizeWidth = lw
  __F(self).minResizeHeight = lh
  __F(self).maxResizeWidth = hw
  __F(self).maxResizeHeight = hh
end
 end)(),
["SetToplevel"]=function(self, a0) local f = __F(self) f.toplevel = a0 end,
["SetUserPlaced"]=function(self, a0) local f = __F(self) f.isUserPlaced = a0 end,
["GetAnchorType"]=function(self) local f = __F(self) return f.tooltipAnchorType end,
["GetOwner"]=function(self) local f = __F(self) return f.tooltipOwner end,
["IsOwned"]=(function() return function(self, owner)
  return __F(self).tooltipOwner == owner
end
 end)(),
["NumLines"]=function(self) local f = __F(self) return f.tooltipLines end,
["SetOwner"]=(function() local anchorTypes = {
  ANCHOR_BOTTOM = true,
  ANCHOR_BOTTOMLEFT = true,
  ANCHOR_BOTTOMRIGHT = true,
  ANCHOR_CURSOR = true,
  ANCHOR_LEFT = true,
  ANCHOR_NONE = true,
  ANCHOR_PRESERVE = true,
  ANCHOR_RIGHT = true,
  ANCHOR_TOP = true,
  ANCHOR_TOPLEFT = true,
  ANCHOR_TOPRIGHT = true,
}
return function(self, owner, anchorType)
  __F(self).tooltipOwner = owner
  __F(self).tooltipAnchorType = anchorTypes[anchorType] and anchorType or 'ANCHOR_LEFT'
end
 end)()}
INIT["LayeredRegion"] = {["forbidden"]=false,["alpha"]=1,["scale"]=1,["shown"]=true,["collapsesLayout"]=false,["dirty"]=false,["explicitlyProtected"]=false,["height"]=0,["isIgnoringParentAlpha"]=false,["isIgnoringParentScale"]=false,["mouseClickEnabled"]=false,["mouseMotionEnabled"]=false,["mouseWheelEnabled"]=false,["valid"]=false,["width"]=0,["layer"]="ARTWORK",["sublevel"]=0,["vertexColorB"]=1,["vertexColorG"]=1,["vertexColorR"]=1}
OT["LayeredRegion"] = {["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetAlpha"]=function(self) local f = __F(self) return f.alpha end,
["GetScale"]=function(self) local f = __F(self) return f.scale end,
["IsShown"]=function(self) local f = __F(self) return f.shown end,
["SetAlpha"]=(function() return function(self, alpha)
  __F(self).alpha = alpha < 0 and 0 or alpha > 1 and 1 or alpha
end
 end)(),
["SetScale"]=(function() return function(self, scale)
  if scale > 0 then
    __F(self).scale = scale
  end
end
 end)(),
["CollapsesLayout"]=function(self) local f = __F(self) return f.collapsesLayout end,
["EnableMouse"]=(function() return function(self, value)
  __F(self).mouseClickEnabled = not not value
  __F(self).mouseMotionEnabled = not not value
end
 end)(),
["EnableMouseWheel"]=function(self, a0) local f = __F(self) f.mouseWheelEnabled = a0 end,
["GetEffectiveScale"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentScale then
    return __F(self).scale
  else
    return __F(self).parent:GetEffectiveScale() * __F(self).scale
  end
end
 end)(),
["IsIgnoringParentAlpha"]=function(self) local f = __F(self) return f.isIgnoringParentAlpha end,
["IsIgnoringParentScale"]=function(self) local f = __F(self) return f.isIgnoringParentScale end,
["IsMouseClickEnabled"]=function(self) local f = __F(self) return f.mouseClickEnabled end,
["IsMouseEnabled"]=(function() return function(self)
  return __F(self).mouseClickEnabled and __F(self).mouseMotionEnabled
end
 end)(),
["IsMouseMotionEnabled"]=function(self) local f = __F(self) return f.mouseMotionEnabled end,
["IsMouseWheelEnabled"]=function(self) local f = __F(self) return f.mouseWheelEnabled end,
["IsProtected"]=(function() return function(self)
  -- TODO walk anchor hierarchy
  return __F(self).explicitlyProtected, __F(self).explicitlyProtected
end
 end)(),
["SetCollapsesLayout"]=function(self, a0) local f = __F(self) f.collapsesLayout = a0 end,
["SetIgnoreParentAlpha"]=function(self, a0) local f = __F(self) f.isIgnoringParentAlpha = a0 end,
["SetIgnoreParentScale"]=function(self, a0) local f = __F(self) f.isIgnoringParentScale = a0 end,
["SetMouseClickEnabled"]=function(self, a0) local f = __F(self) f.mouseClickEnabled = a0 end,
["SetMouseMotionEnabled"]=function(self, a0) local f = __F(self) f.mouseMotionEnabled = a0 end,
["GetDrawLayer"]=function(self) local f = __F(self) return f.layer, f.sublevel end,
["GetVertexColor"]=function(self) local f = __F(self) return f.vertexColorR, f.vertexColorG, f.vertexColorB, f.alpha end,
["SetDrawLayer"]=function(self, a0, a1) local f = __F(self) f.layer = a0 f.sublevel = a1 end,
["SetVertexColor"]=(function() return function(self, r, g, b, a)
  __F(self).vertexColorR = r
  __F(self).vertexColorG = g
  __F(self).vertexColorB = b
  __F(self).alpha = a or __F(self).alpha
end
 end)()}
INIT["Line"] = {["forbidden"]=false,["alpha"]=1,["scale"]=1,["shown"]=true,["collapsesLayout"]=false,["dirty"]=false,["explicitlyProtected"]=false,["height"]=0,["isIgnoringParentAlpha"]=false,["isIgnoringParentScale"]=false,["mouseClickEnabled"]=false,["mouseMotionEnabled"]=false,["mouseWheelEnabled"]=false,["valid"]=false,["width"]=0,["layer"]="ARTWORK",["sublevel"]=0,["vertexColorB"]=1,["vertexColorG"]=1,["vertexColorR"]=1,["blendMode"]="BLEND",["blx"]=0,["bly"]=1,["brx"]=1,["bry"]=1,["desaturation"]=0,["horizTile"]=false,["texelSnappingBias"]=0.3,["tlx"]=0,["tly"]=0,["trx"]=1,["try"]=0,["vertTile"]=false,["hitRectThickness"]=0,["thickness"]=4}
OT["Line"] = {["GetAnimationGroups"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).animationGroups:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetAlpha"]=function(self) local f = __F(self) return f.alpha end,
["GetScale"]=function(self) local f = __F(self) return f.scale end,
["IsShown"]=function(self) local f = __F(self) return f.shown end,
["SetAlpha"]=(function() return function(self, alpha)
  __F(self).alpha = alpha < 0 and 0 or alpha > 1 and 1 or alpha
end
 end)(),
["SetScale"]=(function() return function(self, scale)
  if scale > 0 then
    __F(self).scale = scale
  end
end
 end)(),
["CollapsesLayout"]=function(self) local f = __F(self) return f.collapsesLayout end,
["EnableMouse"]=(function() return function(self, value)
  __F(self).mouseClickEnabled = not not value
  __F(self).mouseMotionEnabled = not not value
end
 end)(),
["EnableMouseWheel"]=function(self, a0) local f = __F(self) f.mouseWheelEnabled = a0 end,
["GetEffectiveScale"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentScale then
    return __F(self).scale
  else
    return __F(self).parent:GetEffectiveScale() * __F(self).scale
  end
end
 end)(),
["IsIgnoringParentAlpha"]=function(self) local f = __F(self) return f.isIgnoringParentAlpha end,
["IsIgnoringParentScale"]=function(self) local f = __F(self) return f.isIgnoringParentScale end,
["IsMouseClickEnabled"]=function(self) local f = __F(self) return f.mouseClickEnabled end,
["IsMouseEnabled"]=(function() return function(self)
  return __F(self).mouseClickEnabled and __F(self).mouseMotionEnabled
end
 end)(),
["IsMouseMotionEnabled"]=function(self) local f = __F(self) return f.mouseMotionEnabled end,
["IsMouseWheelEnabled"]=function(self) local f = __F(self) return f.mouseWheelEnabled end,
["IsProtected"]=(function() return function(self)
  -- TODO walk anchor hierarchy
  return __F(self).explicitlyProtected, __F(self).explicitlyProtected
end
 end)(),
["SetCollapsesLayout"]=function(self, a0) local f = __F(self) f.collapsesLayout = a0 end,
["SetIgnoreParentAlpha"]=function(self, a0) local f = __F(self) f.isIgnoringParentAlpha = a0 end,
["SetIgnoreParentScale"]=function(self, a0) local f = __F(self) f.isIgnoringParentScale = a0 end,
["SetMouseClickEnabled"]=function(self, a0) local f = __F(self) f.mouseClickEnabled = a0 end,
["SetMouseMotionEnabled"]=function(self, a0) local f = __F(self) f.mouseMotionEnabled = a0 end,
["GetDrawLayer"]=function(self) local f = __F(self) return f.layer, f.sublevel end,
["GetVertexColor"]=function(self) local f = __F(self) return f.vertexColorR, f.vertexColorG, f.vertexColorB, f.alpha end,
["SetDrawLayer"]=function(self, a0, a1) local f = __F(self) f.layer = a0 f.sublevel = a1 end,
["SetVertexColor"]=(function() return function(self, r, g, b, a)
  __F(self).vertexColorR = r
  __F(self).vertexColorG = g
  __F(self).vertexColorB = b
  __F(self).alpha = a or __F(self).alpha
end
 end)(),
["GetAtlas"]=function(self) local f = __F(self) return f.atlas end,
["GetBlendMode"]=function(self) local f = __F(self) return f.blendMode end,
["GetDesaturation"]=function(self) local f = __F(self) return f.desaturation end,
["GetHorizTile"]=function(self) local f = __F(self) return f.horizTile end,
["GetTexCoord"]=function(self) local f = __F(self) return f.tlx, f.tly, f.blx, f.bly, f.trx, f.try, f.brx, f.bry end,
["GetTexelSnappingBias"]=function(self) local f = __F(self) return f.texelSnappingBias end,
["GetVertTile"]=function(self) local f = __F(self) return f.vertTile end,
["SetBlendMode"]=function(self, a0) local f = __F(self) f.blendMode = a0 end,
["SetColorTexture"]=(function() return function(self, r, g, b, a)
  __F(self).colorTextureR = assert(tonumber(r))
  __F(self).colorTextureG = assert(tonumber(g))
  __F(self).colorTextureB = assert(tonumber(b))
  __F(self).colorTextureA = tonumber(a) or 1
  __F(self).texture = nil
  __F(self).atlas = nil
end
 end)(),
["SetDesaturation"]=function(self, a0) local f = __F(self) f.desaturation = a0 end,
["SetGradient"]=(function() return function(self)
  -- TODO actually store gradient information, issue #467
  self:SetVertexColor(1, 1, 1, 1)
end
 end)(),
["SetHorizTile"]=function(self, a0) local f = __F(self) f.horizTile = a0 end,
["SetMask"]=function(self, a0) local f = __F(self) f.maskName = a0 end,
["SetTexCoord"]=(function() return function(self, a1, a2, a3, a4, a5, a6, a7, a8)
  a1 = assert(tonumber(a1))
  a2 = assert(tonumber(a2))
  a3 = assert(tonumber(a3))
  a4 = assert(tonumber(a4))
  if tonumber(a5) then
    a5 = assert(tonumber(a5))
    a6 = assert(tonumber(a6))
    a7 = assert(tonumber(a7))
    a8 = assert(tonumber(a8))
    __F(self).tlx = a1
    __F(self).tly = a2
    __F(self).blx = a3
    __F(self).bly = a4
    __F(self).trx = a5
    __F(self).try = a6
    __F(self).brx = a7
    __F(self).bry = a8
  else
    __F(self).tlx = a1
    __F(self).tly = a3
    __F(self).blx = a1
    __F(self).bly = a4
    __F(self).trx = a2
    __F(self).try = a3
    __F(self).brx = a2
    __F(self).bry = a4
  end
end
 end)(),
["SetTexelSnappingBias"]=function(self, a0) local f = __F(self) f.texelSnappingBias = a0 end,
["SetTexture"]=(function() return function(self, tex)
  __F(self).colorTextureR = nil
  __F(self).colorTextureG = nil
  __F(self).colorTextureB = nil
  __F(self).colorTextureA = nil
  __F(self).atlas = nil
  __F(self).texture = tonumber(tex) or tostring(tex)
  return true
end
 end)(),
["SetVertTile"]=function(self, a0) local f = __F(self) f.vertTile = a0 end,
["GetHitRectThickness"]=function(self) local f = __F(self) return f.hitRectThickness end,
["GetThickness"]=function(self) local f = __F(self) return f.thickness end,
["SetHitRectThickness"]=function(self, a0) local f = __F(self) f.hitRectThickness = a0 end,
["SetThickness"]=function(self, a0) local f = __F(self) f.thickness = a0 end}
INIT["LineScale"] = {["forbidden"]=false,["endDelay"]=0,["order"]=0,["smoothing"]="NONE",["smoothProgress"]=0,["startDelay"]=0,["originPoint"]="CENTER",["originX"]=0,["originY"]=0}
OT["LineScale"] = {["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetEndDelay"]=function(self) local f = __F(self) return f.endDelay end,
["GetOrder"]=function(self) local f = __F(self) return f.order end,
["GetRegionParent"]=(function() return function(self)
  return __F(self).parent.parent
end
 end)(),
["GetSmoothing"]=function(self) local f = __F(self) return f.smoothing end,
["GetSmoothProgress"]=function(self) local f = __F(self) return f.smoothProgress end,
["GetStartDelay"]=function(self) local f = __F(self) return f.startDelay end,
["GetTarget"]=(function() return function(self)
  -- TODO decouple from this default
  return __F(self).parent.parent
end
 end)(),
["SetOrder"]=function(self, a0) local f = __F(self) f.order = a0 end,
["SetSmoothing"]=function(self, a0) local f = __F(self) f.smoothing = a0 end,
["SetSmoothProgress"]=function(self, a0) local f = __F(self) f.smoothProgress = a0 end,
["GetOrigin"]=function(self) local f = __F(self) return f.originPoint, f.originX, f.originY end,
["SetOrigin"]=function(self, a0, a1, a2) local f = __F(self) f.originPoint = a0 f.originX = a1 f.originY = a2 end}
INIT["LineTranslation"] = {["forbidden"]=false,["endDelay"]=0,["order"]=0,["smoothing"]="NONE",["smoothProgress"]=0,["startDelay"]=0,["offsetX"]=0,["offsetY"]=0}
OT["LineTranslation"] = {["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetEndDelay"]=function(self) local f = __F(self) return f.endDelay end,
["GetOrder"]=function(self) local f = __F(self) return f.order end,
["GetRegionParent"]=(function() return function(self)
  return __F(self).parent.parent
end
 end)(),
["GetSmoothing"]=function(self) local f = __F(self) return f.smoothing end,
["GetSmoothProgress"]=function(self) local f = __F(self) return f.smoothProgress end,
["GetStartDelay"]=function(self) local f = __F(self) return f.startDelay end,
["GetTarget"]=(function() return function(self)
  -- TODO decouple from this default
  return __F(self).parent.parent
end
 end)(),
["SetOrder"]=function(self, a0) local f = __F(self) f.order = a0 end,
["SetSmoothing"]=function(self, a0) local f = __F(self) f.smoothing = a0 end,
["SetSmoothProgress"]=function(self, a0) local f = __F(self) f.smoothProgress = a0 end,
["GetOffset"]=function(self) local f = __F(self) return f.offsetX, f.offsetY end,
["SetOffset"]=function(self, a0, a1) local f = __F(self) f.offsetX = a0 f.offsetY = a1 end}
INIT["MaskTexture"] = {["forbidden"]=false,["alpha"]=1,["scale"]=1,["shown"]=true,["collapsesLayout"]=false,["dirty"]=false,["explicitlyProtected"]=false,["height"]=0,["isIgnoringParentAlpha"]=false,["isIgnoringParentScale"]=false,["mouseClickEnabled"]=false,["mouseMotionEnabled"]=false,["mouseWheelEnabled"]=false,["valid"]=false,["width"]=0,["layer"]="ARTWORK",["sublevel"]=0,["vertexColorB"]=1,["vertexColorG"]=1,["vertexColorR"]=1,["blendMode"]="BLEND",["blx"]=0,["bly"]=1,["brx"]=1,["bry"]=1,["desaturation"]=0,["horizTile"]=false,["texelSnappingBias"]=0.3,["tlx"]=0,["tly"]=0,["trx"]=1,["try"]=0,["vertTile"]=false}
OT["MaskTexture"] = {["GetAnimationGroups"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).animationGroups:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetAlpha"]=function(self) local f = __F(self) return f.alpha end,
["GetScale"]=function(self) local f = __F(self) return f.scale end,
["IsShown"]=function(self) local f = __F(self) return f.shown end,
["SetAlpha"]=(function() return function(self, alpha)
  __F(self).alpha = alpha < 0 and 0 or alpha > 1 and 1 or alpha
end
 end)(),
["SetScale"]=(function() return function(self, scale)
  if scale > 0 then
    __F(self).scale = scale
  end
end
 end)(),
["CollapsesLayout"]=function(self) local f = __F(self) return f.collapsesLayout end,
["EnableMouse"]=(function() return function(self, value)
  __F(self).mouseClickEnabled = not not value
  __F(self).mouseMotionEnabled = not not value
end
 end)(),
["EnableMouseWheel"]=function(self, a0) local f = __F(self) f.mouseWheelEnabled = a0 end,
["GetEffectiveScale"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentScale then
    return __F(self).scale
  else
    return __F(self).parent:GetEffectiveScale() * __F(self).scale
  end
end
 end)(),
["IsIgnoringParentAlpha"]=function(self) local f = __F(self) return f.isIgnoringParentAlpha end,
["IsIgnoringParentScale"]=function(self) local f = __F(self) return f.isIgnoringParentScale end,
["IsMouseClickEnabled"]=function(self) local f = __F(self) return f.mouseClickEnabled end,
["IsMouseEnabled"]=(function() return function(self)
  return __F(self).mouseClickEnabled and __F(self).mouseMotionEnabled
end
 end)(),
["IsMouseMotionEnabled"]=function(self) local f = __F(self) return f.mouseMotionEnabled end,
["IsMouseWheelEnabled"]=function(self) local f = __F(self) return f.mouseWheelEnabled end,
["IsProtected"]=(function() return function(self)
  -- TODO walk anchor hierarchy
  return __F(self).explicitlyProtected, __F(self).explicitlyProtected
end
 end)(),
["SetCollapsesLayout"]=function(self, a0) local f = __F(self) f.collapsesLayout = a0 end,
["SetIgnoreParentAlpha"]=function(self, a0) local f = __F(self) f.isIgnoringParentAlpha = a0 end,
["SetIgnoreParentScale"]=function(self, a0) local f = __F(self) f.isIgnoringParentScale = a0 end,
["SetMouseClickEnabled"]=function(self, a0) local f = __F(self) f.mouseClickEnabled = a0 end,
["SetMouseMotionEnabled"]=function(self, a0) local f = __F(self) f.mouseMotionEnabled = a0 end,
["GetDrawLayer"]=function(self) local f = __F(self) return f.layer, f.sublevel end,
["GetVertexColor"]=function(self) local f = __F(self) return f.vertexColorR, f.vertexColorG, f.vertexColorB, f.alpha end,
["SetDrawLayer"]=function(self, a0, a1) local f = __F(self) f.layer = a0 f.sublevel = a1 end,
["SetVertexColor"]=(function() return function(self, r, g, b, a)
  __F(self).vertexColorR = r
  __F(self).vertexColorG = g
  __F(self).vertexColorB = b
  __F(self).alpha = a or __F(self).alpha
end
 end)(),
["GetAtlas"]=function(self) local f = __F(self) return f.atlas end,
["GetBlendMode"]=function(self) local f = __F(self) return f.blendMode end,
["GetDesaturation"]=function(self) local f = __F(self) return f.desaturation end,
["GetHorizTile"]=function(self) local f = __F(self) return f.horizTile end,
["GetTexCoord"]=function(self) local f = __F(self) return f.tlx, f.tly, f.blx, f.bly, f.trx, f.try, f.brx, f.bry end,
["GetTexelSnappingBias"]=function(self) local f = __F(self) return f.texelSnappingBias end,
["GetVertTile"]=function(self) local f = __F(self) return f.vertTile end,
["SetBlendMode"]=function(self, a0) local f = __F(self) f.blendMode = a0 end,
["SetColorTexture"]=(function() return function(self, r, g, b, a)
  __F(self).colorTextureR = assert(tonumber(r))
  __F(self).colorTextureG = assert(tonumber(g))
  __F(self).colorTextureB = assert(tonumber(b))
  __F(self).colorTextureA = tonumber(a) or 1
  __F(self).texture = nil
  __F(self).atlas = nil
end
 end)(),
["SetDesaturation"]=function(self, a0) local f = __F(self) f.desaturation = a0 end,
["SetGradient"]=(function() return function(self)
  -- TODO actually store gradient information, issue #467
  self:SetVertexColor(1, 1, 1, 1)
end
 end)(),
["SetHorizTile"]=function(self, a0) local f = __F(self) f.horizTile = a0 end,
["SetMask"]=function(self, a0) local f = __F(self) f.maskName = a0 end,
["SetTexCoord"]=(function() return function(self, a1, a2, a3, a4, a5, a6, a7, a8)
  a1 = assert(tonumber(a1))
  a2 = assert(tonumber(a2))
  a3 = assert(tonumber(a3))
  a4 = assert(tonumber(a4))
  if tonumber(a5) then
    a5 = assert(tonumber(a5))
    a6 = assert(tonumber(a6))
    a7 = assert(tonumber(a7))
    a8 = assert(tonumber(a8))
    __F(self).tlx = a1
    __F(self).tly = a2
    __F(self).blx = a3
    __F(self).bly = a4
    __F(self).trx = a5
    __F(self).try = a6
    __F(self).brx = a7
    __F(self).bry = a8
  else
    __F(self).tlx = a1
    __F(self).tly = a3
    __F(self).blx = a1
    __F(self).bly = a4
    __F(self).trx = a2
    __F(self).try = a3
    __F(self).brx = a2
    __F(self).bry = a4
  end
end
 end)(),
["SetTexelSnappingBias"]=function(self, a0) local f = __F(self) f.texelSnappingBias = a0 end,
["SetTexture"]=(function() return function(self, tex)
  __F(self).colorTextureR = nil
  __F(self).colorTextureG = nil
  __F(self).colorTextureB = nil
  __F(self).colorTextureA = nil
  __F(self).atlas = nil
  __F(self).texture = tonumber(tex) or tostring(tex)
  return true
end
 end)(),
["SetVertTile"]=function(self, a0) local f = __F(self) f.vertTile = a0 end}
INIT["MessageFrame"] = {["indentedWordWrap"]=false,["justifyh"]="CENTER",["justifyv"]="MIDDLE",["spacing"]=0,["forbidden"]=false,["alpha"]=1,["scale"]=1,["shown"]=true,["collapsesLayout"]=false,["dirty"]=false,["explicitlyProtected"]=false,["height"]=0,["isIgnoringParentAlpha"]=false,["isIgnoringParentScale"]=false,["mouseClickEnabled"]=false,["mouseMotionEnabled"]=false,["mouseWheelEnabled"]=false,["valid"]=false,["width"]=0,["dontSavePosition"]=false,["flattensRenderLayers"]=false,["frameLevel"]=0,["frameStrata"]="MEDIUM",["hasFixedFrameLevel"]=false,["hasFixedFrameStrata"]=false,["hitBottom"]=0,["hitLeft"]=0,["hitRight"]=0,["hitTop"]=0,["hyperlinkPropagateToParent"]=false,["hyperlinksEnabled"]=false,["id"]=0,["isClampedToScreen"]=false,["isUserPlaced"]=false,["maxResizeHeight"]=0,["maxResizeWidth"]=0,["minResizeHeight"]=0,["minResizeWidth"]=0,["movable"]=false,["propagateKeyboardInput"]=false,["resizable"]=false,["toplevel"]=false,["fadeDuration"]=3,["fadePower"]=1,["fading"]=true,["insertMode"]="BOTTOM",["timeVisible"]=10}
OT["MessageFrame"] = {["GetIndentedWordWrap"]=function(self) local f = __F(self) return f.indentedWordWrap end,
["GetJustifyH"]=function(self) local f = __F(self) return f.justifyh end,
["GetJustifyV"]=function(self) local f = __F(self) return f.justifyv end,
["GetSpacing"]=function(self) local f = __F(self) return f.spacing end,
["SetIndentedWordWrap"]=function(self, a0) local f = __F(self) f.indentedWordWrap = a0 end,
["SetJustifyH"]=function(self, a0) local f = __F(self) f.justifyh = a0 end,
["SetJustifyV"]=function(self, a0) local f = __F(self) f.justifyv = a0 end,
["SetSpacing"]=function(self, a0) local f = __F(self) f.spacing = a0 end,
["GetAnimationGroups"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).animationGroups:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetAlpha"]=function(self) local f = __F(self) return f.alpha end,
["GetScale"]=function(self) local f = __F(self) return f.scale end,
["IsShown"]=function(self) local f = __F(self) return f.shown end,
["SetAlpha"]=(function() return function(self, alpha)
  __F(self).alpha = alpha < 0 and 0 or alpha > 1 and 1 or alpha
end
 end)(),
["SetScale"]=(function() return function(self, scale)
  if scale > 0 then
    __F(self).scale = scale
  end
end
 end)(),
["CollapsesLayout"]=function(self) local f = __F(self) return f.collapsesLayout end,
["EnableMouse"]=(function() return function(self, value)
  __F(self).mouseClickEnabled = not not value
  __F(self).mouseMotionEnabled = not not value
end
 end)(),
["EnableMouseWheel"]=function(self, a0) local f = __F(self) f.mouseWheelEnabled = a0 end,
["GetEffectiveScale"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentScale then
    return __F(self).scale
  else
    return __F(self).parent:GetEffectiveScale() * __F(self).scale
  end
end
 end)(),
["IsIgnoringParentAlpha"]=function(self) local f = __F(self) return f.isIgnoringParentAlpha end,
["IsIgnoringParentScale"]=function(self) local f = __F(self) return f.isIgnoringParentScale end,
["IsMouseClickEnabled"]=function(self) local f = __F(self) return f.mouseClickEnabled end,
["IsMouseEnabled"]=(function() return function(self)
  return __F(self).mouseClickEnabled and __F(self).mouseMotionEnabled
end
 end)(),
["IsMouseMotionEnabled"]=function(self) local f = __F(self) return f.mouseMotionEnabled end,
["IsMouseWheelEnabled"]=function(self) local f = __F(self) return f.mouseWheelEnabled end,
["IsProtected"]=(function() return function(self)
  -- TODO walk anchor hierarchy
  return __F(self).explicitlyProtected, __F(self).explicitlyProtected
end
 end)(),
["SetCollapsesLayout"]=function(self, a0) local f = __F(self) f.collapsesLayout = a0 end,
["SetIgnoreParentAlpha"]=function(self, a0) local f = __F(self) f.isIgnoringParentAlpha = a0 end,
["SetIgnoreParentScale"]=function(self, a0) local f = __F(self) f.isIgnoringParentScale = a0 end,
["SetMouseClickEnabled"]=function(self, a0) local f = __F(self) f.mouseClickEnabled = a0 end,
["SetMouseMotionEnabled"]=function(self, a0) local f = __F(self) f.mouseMotionEnabled = a0 end,
["DoesHyperlinkPropagateToParent"]=function(self) local f = __F(self) return f.hyperlinkPropagateToParent end,
["GetAttribute"]=(function() return function(self, arg1, arg2, ...)
  local attrs = __F(self).attributes
  if arg1 and not arg2 then
    return attrs[arg1]
  elseif not arg2 or select('#', ...) == 0 then
    local taint = _G.THETAINT and '\nLua Taint: ' .. _G.THETAINT or ''
    error('Arguments: ("name")' .. taint, 0)
  else
    arg1 = arg1 or ''
    local arg3 = (...) or ''
    local keys = {
      arg1 .. arg2 .. arg3,
      '*' .. arg2 .. arg3,
      arg1 .. arg2 .. '*',
      '*' .. arg2 .. '*',
      arg2,
    }
    for _, k in ipairs(keys) do
      if attrs[k] ~= nil then
        return attrs[k]
      end
    end
    return nil
  end
end
 end)(),
["GetChildren"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).children:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetDontSavePosition"]=function(self) local f = __F(self) return f.dontSavePosition end,
["GetEffectiveAlpha"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentAlpha then
    return __F(self).alpha
  else
    return __F(self).parent:GetEffectiveAlpha() * __F(self).alpha
  end
end
 end)(),
["GetFlattensRenderLayers"]=function(self) local f = __F(self) return f.flattensRenderLayers end,
["GetFrameLevel"]=function(self) local f = __F(self) return f.frameLevel end,
["GetFrameStrata"]=function(self) local f = __F(self) return f.frameStrata end,
["GetHitRectInsets"]=function(self) local f = __F(self) return f.hitLeft, f.hitRight, f.hitTop, f.hitBottom end,
["GetHyperlinksEnabled"]=function(self) local f = __F(self) return f.hyperlinksEnabled end,
["GetID"]=function(self) local f = __F(self) return f.id end,
["GetNumChildren"]=(function() return function(self)
  local n = 0
  for _ in __F(self).children:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetNumRegions"]=(function() return function(self)
  local n = 0
  for _ in __F(self).regions:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetPropagateKeyboardInput"]=function(self) local f = __F(self) return f.propagateKeyboardInput end,
["GetRegions"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).regions:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetResizeBounds"]=function(self) local f = __F(self) return f.minResizeWidth, f.minResizeHeight, f.maxResizeWidth, f.maxResizeHeight end,
["HasFixedFrameLevel"]=function(self) local f = __F(self) return f.hasFixedFrameLevel end,
["HasFixedFrameStrata"]=function(self) local f = __F(self) return f.hasFixedFrameStrata end,
["IsClampedToScreen"]=function(self) local f = __F(self) return f.isClampedToScreen end,
["IsMovable"]=function(self) local f = __F(self) return f.movable end,
["IsResizable"]=function(self) local f = __F(self) return f.resizable end,
["IsToplevel"]=function(self) local f = __F(self) return f.toplevel end,
["IsUserPlaced"]=function(self) local f = __F(self) return f.isUserPlaced end,
["SetAttributeNoHandler"]=(function() return function(self, name, value)
  __F(self).attributes[name] = value
end
 end)(),
["SetClampedToScreen"]=function(self, a0) local f = __F(self) f.isClampedToScreen = a0 end,
["SetDontSavePosition"]=function(self, a0) local f = __F(self) f.dontSavePosition = a0 end,
["SetFixedFrameLevel"]=function(self, a0) local f = __F(self) f.hasFixedFrameLevel = a0 end,
["SetFixedFrameStrata"]=function(self, a0) local f = __F(self) f.hasFixedFrameStrata = a0 end,
["SetFlattensRenderLayers"]=function(self, a0) local f = __F(self) f.flattensRenderLayers = a0 end,
["SetFrameLevel"]=(function() return function(self, level)
  __F(self).frameLevel = assert(tonumber(level), 'invalid level')
  for kid in __F(self).children:entries() do
    if not kid:HasFixedFrameLevel() then
      kid:SetFrameLevel(__F(self).frameLevel + 1)
    end
  end
end
 end)(),
["SetFrameStrata"]=function(self, a0) local f = __F(self) f.frameStrata = a0 end,
["SetHitRectInsets"]=function(self, a0, a1, a2, a3) local f = __F(self) f.hitLeft = a0 f.hitRight = a1 f.hitTop = a2 f.hitBottom = a3 end,
["SetHyperlinkPropagateToParent"]=function(self, a0) local f = __F(self) f.hyperlinkPropagateToParent = a0 end,
["SetHyperlinksEnabled"]=function(self, a0) local f = __F(self) f.hyperlinksEnabled = a0 end,
["SetID"]=function(self, a0) local f = __F(self) f.id = a0 end,
["SetMovable"]=function(self, a0) local f = __F(self) f.movable = a0 end,
["SetPropagateKeyboardInput"]=function(self, a0) local f = __F(self) f.propagateKeyboardInput = a0 end,
["SetResizable"]=function(self, a0) local f = __F(self) f.resizable = a0 end,
["SetResizeBounds"]=(function() return function(self, lw, lh, hw, hh)
  lw = assert(tonumber(lw))
  lh = assert(tonumber(lh))
  hw = tonumber(hw) or 0
  hh = tonumber(hh) or 0
  __F(self).minResizeWidth = lw
  __F(self).minResizeHeight = lh
  __F(self).maxResizeWidth = hw
  __F(self).maxResizeHeight = hh
end
 end)(),
["SetToplevel"]=function(self, a0) local f = __F(self) f.toplevel = a0 end,
["SetUserPlaced"]=function(self, a0) local f = __F(self) f.isUserPlaced = a0 end,
["GetFadeDuration"]=function(self) local f = __F(self) return f.fadeDuration end,
["GetFadePower"]=function(self) local f = __F(self) return f.fadePower end,
["GetFading"]=function(self) local f = __F(self) return f.fading end,
["GetInsertMode"]=function(self) local f = __F(self) return f.insertMode end,
["GetTimeVisible"]=function(self) local f = __F(self) return f.timeVisible end,
["SetFadeDuration"]=function(self, a0) local f = __F(self) f.fadeDuration = a0 end,
["SetFadePower"]=function(self, a0) local f = __F(self) f.fadePower = a0 end,
["SetFading"]=function(self, a0) local f = __F(self) f.fading = a0 end,
["SetInsertMode"]=function(self, a0) local f = __F(self) f.insertMode = a0 end,
["SetTimeVisible"]=function(self, a0) local f = __F(self) f.timeVisible = a0 end}
INIT["Minimap"] = {["forbidden"]=false,["alpha"]=1,["scale"]=1,["shown"]=true,["collapsesLayout"]=false,["dirty"]=false,["explicitlyProtected"]=false,["height"]=0,["isIgnoringParentAlpha"]=false,["isIgnoringParentScale"]=false,["mouseClickEnabled"]=false,["mouseMotionEnabled"]=false,["mouseWheelEnabled"]=false,["valid"]=false,["width"]=0,["dontSavePosition"]=false,["flattensRenderLayers"]=false,["frameLevel"]=0,["frameStrata"]="MEDIUM",["hasFixedFrameLevel"]=false,["hasFixedFrameStrata"]=false,["hitBottom"]=0,["hitLeft"]=0,["hitRight"]=0,["hitTop"]=0,["hyperlinkPropagateToParent"]=false,["hyperlinksEnabled"]=false,["id"]=0,["isClampedToScreen"]=false,["isUserPlaced"]=false,["maxResizeHeight"]=0,["maxResizeWidth"]=0,["minResizeHeight"]=0,["minResizeWidth"]=0,["movable"]=false,["propagateKeyboardInput"]=false,["resizable"]=false,["toplevel"]=false,["zoom"]=0}
OT["Minimap"] = {["GetAnimationGroups"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).animationGroups:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetAlpha"]=function(self) local f = __F(self) return f.alpha end,
["GetScale"]=function(self) local f = __F(self) return f.scale end,
["IsShown"]=function(self) local f = __F(self) return f.shown end,
["SetAlpha"]=(function() return function(self, alpha)
  __F(self).alpha = alpha < 0 and 0 or alpha > 1 and 1 or alpha
end
 end)(),
["SetScale"]=(function() return function(self, scale)
  if scale > 0 then
    __F(self).scale = scale
  end
end
 end)(),
["CollapsesLayout"]=function(self) local f = __F(self) return f.collapsesLayout end,
["EnableMouse"]=(function() return function(self, value)
  __F(self).mouseClickEnabled = not not value
  __F(self).mouseMotionEnabled = not not value
end
 end)(),
["EnableMouseWheel"]=function(self, a0) local f = __F(self) f.mouseWheelEnabled = a0 end,
["GetEffectiveScale"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentScale then
    return __F(self).scale
  else
    return __F(self).parent:GetEffectiveScale() * __F(self).scale
  end
end
 end)(),
["IsIgnoringParentAlpha"]=function(self) local f = __F(self) return f.isIgnoringParentAlpha end,
["IsIgnoringParentScale"]=function(self) local f = __F(self) return f.isIgnoringParentScale end,
["IsMouseClickEnabled"]=function(self) local f = __F(self) return f.mouseClickEnabled end,
["IsMouseEnabled"]=(function() return function(self)
  return __F(self).mouseClickEnabled and __F(self).mouseMotionEnabled
end
 end)(),
["IsMouseMotionEnabled"]=function(self) local f = __F(self) return f.mouseMotionEnabled end,
["IsMouseWheelEnabled"]=function(self) local f = __F(self) return f.mouseWheelEnabled end,
["IsProtected"]=(function() return function(self)
  -- TODO walk anchor hierarchy
  return __F(self).explicitlyProtected, __F(self).explicitlyProtected
end
 end)(),
["SetCollapsesLayout"]=function(self, a0) local f = __F(self) f.collapsesLayout = a0 end,
["SetIgnoreParentAlpha"]=function(self, a0) local f = __F(self) f.isIgnoringParentAlpha = a0 end,
["SetIgnoreParentScale"]=function(self, a0) local f = __F(self) f.isIgnoringParentScale = a0 end,
["SetMouseClickEnabled"]=function(self, a0) local f = __F(self) f.mouseClickEnabled = a0 end,
["SetMouseMotionEnabled"]=function(self, a0) local f = __F(self) f.mouseMotionEnabled = a0 end,
["DoesHyperlinkPropagateToParent"]=function(self) local f = __F(self) return f.hyperlinkPropagateToParent end,
["GetAttribute"]=(function() return function(self, arg1, arg2, ...)
  local attrs = __F(self).attributes
  if arg1 and not arg2 then
    return attrs[arg1]
  elseif not arg2 or select('#', ...) == 0 then
    local taint = _G.THETAINT and '\nLua Taint: ' .. _G.THETAINT or ''
    error('Arguments: ("name")' .. taint, 0)
  else
    arg1 = arg1 or ''
    local arg3 = (...) or ''
    local keys = {
      arg1 .. arg2 .. arg3,
      '*' .. arg2 .. arg3,
      arg1 .. arg2 .. '*',
      '*' .. arg2 .. '*',
      arg2,
    }
    for _, k in ipairs(keys) do
      if attrs[k] ~= nil then
        return attrs[k]
      end
    end
    return nil
  end
end
 end)(),
["GetChildren"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).children:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetDontSavePosition"]=function(self) local f = __F(self) return f.dontSavePosition end,
["GetEffectiveAlpha"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentAlpha then
    return __F(self).alpha
  else
    return __F(self).parent:GetEffectiveAlpha() * __F(self).alpha
  end
end
 end)(),
["GetFlattensRenderLayers"]=function(self) local f = __F(self) return f.flattensRenderLayers end,
["GetFrameLevel"]=function(self) local f = __F(self) return f.frameLevel end,
["GetFrameStrata"]=function(self) local f = __F(self) return f.frameStrata end,
["GetHitRectInsets"]=function(self) local f = __F(self) return f.hitLeft, f.hitRight, f.hitTop, f.hitBottom end,
["GetHyperlinksEnabled"]=function(self) local f = __F(self) return f.hyperlinksEnabled end,
["GetID"]=function(self) local f = __F(self) return f.id end,
["GetNumChildren"]=(function() return function(self)
  local n = 0
  for _ in __F(self).children:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetNumRegions"]=(function() return function(self)
  local n = 0
  for _ in __F(self).regions:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetPropagateKeyboardInput"]=function(self) local f = __F(self) return f.propagateKeyboardInput end,
["GetRegions"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).regions:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetResizeBounds"]=function(self) local f = __F(self) return f.minResizeWidth, f.minResizeHeight, f.maxResizeWidth, f.maxResizeHeight end,
["HasFixedFrameLevel"]=function(self) local f = __F(self) return f.hasFixedFrameLevel end,
["HasFixedFrameStrata"]=function(self) local f = __F(self) return f.hasFixedFrameStrata end,
["IsClampedToScreen"]=function(self) local f = __F(self) return f.isClampedToScreen end,
["IsMovable"]=function(self) local f = __F(self) return f.movable end,
["IsResizable"]=function(self) local f = __F(self) return f.resizable end,
["IsToplevel"]=function(self) local f = __F(self) return f.toplevel end,
["IsUserPlaced"]=function(self) local f = __F(self) return f.isUserPlaced end,
["SetAttributeNoHandler"]=(function() return function(self, name, value)
  __F(self).attributes[name] = value
end
 end)(),
["SetClampedToScreen"]=function(self, a0) local f = __F(self) f.isClampedToScreen = a0 end,
["SetDontSavePosition"]=function(self, a0) local f = __F(self) f.dontSavePosition = a0 end,
["SetFixedFrameLevel"]=function(self, a0) local f = __F(self) f.hasFixedFrameLevel = a0 end,
["SetFixedFrameStrata"]=function(self, a0) local f = __F(self) f.hasFixedFrameStrata = a0 end,
["SetFlattensRenderLayers"]=function(self, a0) local f = __F(self) f.flattensRenderLayers = a0 end,
["SetFrameLevel"]=(function() return function(self, level)
  __F(self).frameLevel = assert(tonumber(level), 'invalid level')
  for kid in __F(self).children:entries() do
    if not kid:HasFixedFrameLevel() then
      kid:SetFrameLevel(__F(self).frameLevel + 1)
    end
  end
end
 end)(),
["SetFrameStrata"]=function(self, a0) local f = __F(self) f.frameStrata = a0 end,
["SetHitRectInsets"]=function(self, a0, a1, a2, a3) local f = __F(self) f.hitLeft = a0 f.hitRight = a1 f.hitTop = a2 f.hitBottom = a3 end,
["SetHyperlinkPropagateToParent"]=function(self, a0) local f = __F(self) f.hyperlinkPropagateToParent = a0 end,
["SetHyperlinksEnabled"]=function(self, a0) local f = __F(self) f.hyperlinksEnabled = a0 end,
["SetID"]=function(self, a0) local f = __F(self) f.id = a0 end,
["SetMovable"]=function(self, a0) local f = __F(self) f.movable = a0 end,
["SetPropagateKeyboardInput"]=function(self, a0) local f = __F(self) f.propagateKeyboardInput = a0 end,
["SetResizable"]=function(self, a0) local f = __F(self) f.resizable = a0 end,
["SetResizeBounds"]=(function() return function(self, lw, lh, hw, hh)
  lw = assert(tonumber(lw))
  lh = assert(tonumber(lh))
  hw = tonumber(hw) or 0
  hh = tonumber(hh) or 0
  __F(self).minResizeWidth = lw
  __F(self).minResizeHeight = lh
  __F(self).maxResizeWidth = hw
  __F(self).maxResizeHeight = hh
end
 end)(),
["SetToplevel"]=function(self, a0) local f = __F(self) f.toplevel = a0 end,
["SetUserPlaced"]=function(self, a0) local f = __F(self) f.isUserPlaced = a0 end,
["GetZoom"]=function(self) local f = __F(self) return f.zoom end,
["SetZoom"]=function(self, a0) local f = __F(self) f.zoom = a0 end}
INIT["Model"] = {["forbidden"]=false,["alpha"]=1,["scale"]=1,["shown"]=true,["collapsesLayout"]=false,["dirty"]=false,["explicitlyProtected"]=false,["height"]=0,["isIgnoringParentAlpha"]=false,["isIgnoringParentScale"]=false,["mouseClickEnabled"]=false,["mouseMotionEnabled"]=false,["mouseWheelEnabled"]=false,["valid"]=false,["width"]=0,["dontSavePosition"]=false,["flattensRenderLayers"]=false,["frameLevel"]=0,["frameStrata"]="MEDIUM",["hasFixedFrameLevel"]=false,["hasFixedFrameStrata"]=false,["hitBottom"]=0,["hitLeft"]=0,["hitRight"]=0,["hitTop"]=0,["hyperlinkPropagateToParent"]=false,["hyperlinksEnabled"]=false,["id"]=0,["isClampedToScreen"]=false,["isUserPlaced"]=false,["maxResizeHeight"]=0,["maxResizeWidth"]=0,["minResizeHeight"]=0,["minResizeWidth"]=0,["movable"]=false,["propagateKeyboardInput"]=false,["resizable"]=false,["toplevel"]=false,["cameraDistance"]=0,["cameraFacing"]=0,["cameraRoll"]=0,["desaturation"]=0,["facing"]=0,["fogFar"]=1,["fogNear"]=0,["modelAlpha"]=1,["modelScale"]=1,["paused"]=false,["pitch"]=0,["roll"]=0,["shadowEffect"]=0}
OT["Model"] = {["GetAnimationGroups"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).animationGroups:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetAlpha"]=function(self) local f = __F(self) return f.alpha end,
["GetScale"]=function(self) local f = __F(self) return f.scale end,
["IsShown"]=function(self) local f = __F(self) return f.shown end,
["SetAlpha"]=(function() return function(self, alpha)
  __F(self).alpha = alpha < 0 and 0 or alpha > 1 and 1 or alpha
end
 end)(),
["SetScale"]=(function() return function(self, scale)
  if scale > 0 then
    __F(self).scale = scale
  end
end
 end)(),
["CollapsesLayout"]=function(self) local f = __F(self) return f.collapsesLayout end,
["EnableMouse"]=(function() return function(self, value)
  __F(self).mouseClickEnabled = not not value
  __F(self).mouseMotionEnabled = not not value
end
 end)(),
["EnableMouseWheel"]=function(self, a0) local f = __F(self) f.mouseWheelEnabled = a0 end,
["GetEffectiveScale"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentScale then
    return __F(self).scale
  else
    return __F(self).parent:GetEffectiveScale() * __F(self).scale
  end
end
 end)(),
["IsIgnoringParentAlpha"]=function(self) local f = __F(self) return f.isIgnoringParentAlpha end,
["IsIgnoringParentScale"]=function(self) local f = __F(self) return f.isIgnoringParentScale end,
["IsMouseClickEnabled"]=function(self) local f = __F(self) return f.mouseClickEnabled end,
["IsMouseEnabled"]=(function() return function(self)
  return __F(self).mouseClickEnabled and __F(self).mouseMotionEnabled
end
 end)(),
["IsMouseMotionEnabled"]=function(self) local f = __F(self) return f.mouseMotionEnabled end,
["IsMouseWheelEnabled"]=function(self) local f = __F(self) return f.mouseWheelEnabled end,
["IsProtected"]=(function() return function(self)
  -- TODO walk anchor hierarchy
  return __F(self).explicitlyProtected, __F(self).explicitlyProtected
end
 end)(),
["SetCollapsesLayout"]=function(self, a0) local f = __F(self) f.collapsesLayout = a0 end,
["SetIgnoreParentAlpha"]=function(self, a0) local f = __F(self) f.isIgnoringParentAlpha = a0 end,
["SetIgnoreParentScale"]=function(self, a0) local f = __F(self) f.isIgnoringParentScale = a0 end,
["SetMouseClickEnabled"]=function(self, a0) local f = __F(self) f.mouseClickEnabled = a0 end,
["SetMouseMotionEnabled"]=function(self, a0) local f = __F(self) f.mouseMotionEnabled = a0 end,
["DoesHyperlinkPropagateToParent"]=function(self) local f = __F(self) return f.hyperlinkPropagateToParent end,
["GetAttribute"]=(function() return function(self, arg1, arg2, ...)
  local attrs = __F(self).attributes
  if arg1 and not arg2 then
    return attrs[arg1]
  elseif not arg2 or select('#', ...) == 0 then
    local taint = _G.THETAINT and '\nLua Taint: ' .. _G.THETAINT or ''
    error('Arguments: ("name")' .. taint, 0)
  else
    arg1 = arg1 or ''
    local arg3 = (...) or ''
    local keys = {
      arg1 .. arg2 .. arg3,
      '*' .. arg2 .. arg3,
      arg1 .. arg2 .. '*',
      '*' .. arg2 .. '*',
      arg2,
    }
    for _, k in ipairs(keys) do
      if attrs[k] ~= nil then
        return attrs[k]
      end
    end
    return nil
  end
end
 end)(),
["GetChildren"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).children:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetDontSavePosition"]=function(self) local f = __F(self) return f.dontSavePosition end,
["GetEffectiveAlpha"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentAlpha then
    return __F(self).alpha
  else
    return __F(self).parent:GetEffectiveAlpha() * __F(self).alpha
  end
end
 end)(),
["GetFlattensRenderLayers"]=function(self) local f = __F(self) return f.flattensRenderLayers end,
["GetFrameLevel"]=function(self) local f = __F(self) return f.frameLevel end,
["GetFrameStrata"]=function(self) local f = __F(self) return f.frameStrata end,
["GetHitRectInsets"]=function(self) local f = __F(self) return f.hitLeft, f.hitRight, f.hitTop, f.hitBottom end,
["GetHyperlinksEnabled"]=function(self) local f = __F(self) return f.hyperlinksEnabled end,
["GetID"]=function(self) local f = __F(self) return f.id end,
["GetNumChildren"]=(function() return function(self)
  local n = 0
  for _ in __F(self).children:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetNumRegions"]=(function() return function(self)
  local n = 0
  for _ in __F(self).regions:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetPropagateKeyboardInput"]=function(self) local f = __F(self) return f.propagateKeyboardInput end,
["GetRegions"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).regions:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetResizeBounds"]=function(self) local f = __F(self) return f.minResizeWidth, f.minResizeHeight, f.maxResizeWidth, f.maxResizeHeight end,
["HasFixedFrameLevel"]=function(self) local f = __F(self) return f.hasFixedFrameLevel end,
["HasFixedFrameStrata"]=function(self) local f = __F(self) return f.hasFixedFrameStrata end,
["IsClampedToScreen"]=function(self) local f = __F(self) return f.isClampedToScreen end,
["IsMovable"]=function(self) local f = __F(self) return f.movable end,
["IsResizable"]=function(self) local f = __F(self) return f.resizable end,
["IsToplevel"]=function(self) local f = __F(self) return f.toplevel end,
["IsUserPlaced"]=function(self) local f = __F(self) return f.isUserPlaced end,
["SetAttributeNoHandler"]=(function() return function(self, name, value)
  __F(self).attributes[name] = value
end
 end)(),
["SetClampedToScreen"]=function(self, a0) local f = __F(self) f.isClampedToScreen = a0 end,
["SetDontSavePosition"]=function(self, a0) local f = __F(self) f.dontSavePosition = a0 end,
["SetFixedFrameLevel"]=function(self, a0) local f = __F(self) f.hasFixedFrameLevel = a0 end,
["SetFixedFrameStrata"]=function(self, a0) local f = __F(self) f.hasFixedFrameStrata = a0 end,
["SetFlattensRenderLayers"]=function(self, a0) local f = __F(self) f.flattensRenderLayers = a0 end,
["SetFrameLevel"]=(function() return function(self, level)
  __F(self).frameLevel = assert(tonumber(level), 'invalid level')
  for kid in __F(self).children:entries() do
    if not kid:HasFixedFrameLevel() then
      kid:SetFrameLevel(__F(self).frameLevel + 1)
    end
  end
end
 end)(),
["SetFrameStrata"]=function(self, a0) local f = __F(self) f.frameStrata = a0 end,
["SetHitRectInsets"]=function(self, a0, a1, a2, a3) local f = __F(self) f.hitLeft = a0 f.hitRight = a1 f.hitTop = a2 f.hitBottom = a3 end,
["SetHyperlinkPropagateToParent"]=function(self, a0) local f = __F(self) f.hyperlinkPropagateToParent = a0 end,
["SetHyperlinksEnabled"]=function(self, a0) local f = __F(self) f.hyperlinksEnabled = a0 end,
["SetID"]=function(self, a0) local f = __F(self) f.id = a0 end,
["SetMovable"]=function(self, a0) local f = __F(self) f.movable = a0 end,
["SetPropagateKeyboardInput"]=function(self, a0) local f = __F(self) f.propagateKeyboardInput = a0 end,
["SetResizable"]=function(self, a0) local f = __F(self) f.resizable = a0 end,
["SetResizeBounds"]=(function() return function(self, lw, lh, hw, hh)
  lw = assert(tonumber(lw))
  lh = assert(tonumber(lh))
  hw = tonumber(hw) or 0
  hh = tonumber(hh) or 0
  __F(self).minResizeWidth = lw
  __F(self).minResizeHeight = lh
  __F(self).maxResizeWidth = hw
  __F(self).maxResizeHeight = hh
end
 end)(),
["SetToplevel"]=function(self, a0) local f = __F(self) f.toplevel = a0 end,
["SetUserPlaced"]=function(self, a0) local f = __F(self) f.isUserPlaced = a0 end,
["GetCameraDistance"]=function(self) local f = __F(self) return f.cameraDistance end,
["GetCameraFacing"]=function(self) local f = __F(self) return f.cameraFacing end,
["GetCameraRoll"]=function(self) local f = __F(self) return f.cameraRoll end,
["GetDesaturation"]=function(self) local f = __F(self) return f.desaturation end,
["GetFacing"]=function(self) local f = __F(self) return f.facing end,
["GetFogFar"]=function(self) local f = __F(self) return f.fogFar end,
["GetFogNear"]=function(self) local f = __F(self) return f.fogNear end,
["GetModelAlpha"]=function(self) local f = __F(self) return f.modelAlpha end,
["GetModelScale"]=function(self) local f = __F(self) return f.modelScale end,
["GetPaused"]=function(self) local f = __F(self) return f.paused end,
["GetPitch"]=function(self) local f = __F(self) return f.pitch end,
["GetRoll"]=function(self) local f = __F(self) return f.roll end,
["GetShadowEffect"]=function(self) local f = __F(self) return f.shadowEffect end,
["SetCameraDistance"]=function(self, a0) local f = __F(self) f.cameraDistance = a0 end,
["SetCameraFacing"]=function(self, a0) local f = __F(self) f.cameraFacing = a0 end,
["SetCameraRoll"]=function(self, a0) local f = __F(self) f.cameraRoll = a0 end,
["SetDesaturation"]=function(self, a0) local f = __F(self) f.desaturation = a0 end,
["SetFacing"]=function(self, a0) local f = __F(self) f.facing = a0 end,
["SetFogFar"]=function(self, a0) local f = __F(self) f.fogFar = a0 end,
["SetFogNear"]=function(self, a0) local f = __F(self) f.fogNear = a0 end,
["SetModelAlpha"]=function(self, a0) local f = __F(self) f.modelAlpha = a0 end,
["SetModelScale"]=function(self, a0) local f = __F(self) f.modelScale = a0 end,
["SetPaused"]=function(self, a0) local f = __F(self) f.paused = a0 end,
["SetPitch"]=function(self, a0) local f = __F(self) f.pitch = a0 end,
["SetRoll"]=function(self, a0) local f = __F(self) f.roll = a0 end,
["SetShadowEffect"]=function(self, a0) local f = __F(self) f.shadowEffect = a0 end}
INIT["ModelScene"] = {["forbidden"]=false,["alpha"]=1,["scale"]=1,["shown"]=true,["collapsesLayout"]=false,["dirty"]=false,["explicitlyProtected"]=false,["height"]=0,["isIgnoringParentAlpha"]=false,["isIgnoringParentScale"]=false,["mouseClickEnabled"]=false,["mouseMotionEnabled"]=false,["mouseWheelEnabled"]=false,["valid"]=false,["width"]=0,["dontSavePosition"]=false,["flattensRenderLayers"]=false,["frameLevel"]=0,["frameStrata"]="MEDIUM",["hasFixedFrameLevel"]=false,["hasFixedFrameStrata"]=false,["hitBottom"]=0,["hitLeft"]=0,["hitRight"]=0,["hitTop"]=0,["hyperlinkPropagateToParent"]=false,["hyperlinksEnabled"]=false,["id"]=0,["isClampedToScreen"]=false,["isUserPlaced"]=false,["maxResizeHeight"]=0,["maxResizeWidth"]=0,["minResizeHeight"]=0,["minResizeWidth"]=0,["movable"]=false,["propagateKeyboardInput"]=false,["resizable"]=false,["toplevel"]=false,["allowOverlappedModels"]=false,["cameraFarClip"]=100,["cameraFieldOfView"]=0.94248,["cameraNearClip"]=0.2,["fogFar"]=100000000,["fogNear"]=10000000,["lightType"]=0}
OT["ModelScene"] = {["GetAnimationGroups"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).animationGroups:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetAlpha"]=function(self) local f = __F(self) return f.alpha end,
["GetScale"]=function(self) local f = __F(self) return f.scale end,
["IsShown"]=function(self) local f = __F(self) return f.shown end,
["SetAlpha"]=(function() return function(self, alpha)
  __F(self).alpha = alpha < 0 and 0 or alpha > 1 and 1 or alpha
end
 end)(),
["SetScale"]=(function() return function(self, scale)
  if scale > 0 then
    __F(self).scale = scale
  end
end
 end)(),
["CollapsesLayout"]=function(self) local f = __F(self) return f.collapsesLayout end,
["EnableMouse"]=(function() return function(self, value)
  __F(self).mouseClickEnabled = not not value
  __F(self).mouseMotionEnabled = not not value
end
 end)(),
["EnableMouseWheel"]=function(self, a0) local f = __F(self) f.mouseWheelEnabled = a0 end,
["GetEffectiveScale"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentScale then
    return __F(self).scale
  else
    return __F(self).parent:GetEffectiveScale() * __F(self).scale
  end
end
 end)(),
["IsIgnoringParentAlpha"]=function(self) local f = __F(self) return f.isIgnoringParentAlpha end,
["IsIgnoringParentScale"]=function(self) local f = __F(self) return f.isIgnoringParentScale end,
["IsMouseClickEnabled"]=function(self) local f = __F(self) return f.mouseClickEnabled end,
["IsMouseEnabled"]=(function() return function(self)
  return __F(self).mouseClickEnabled and __F(self).mouseMotionEnabled
end
 end)(),
["IsMouseMotionEnabled"]=function(self) local f = __F(self) return f.mouseMotionEnabled end,
["IsMouseWheelEnabled"]=function(self) local f = __F(self) return f.mouseWheelEnabled end,
["IsProtected"]=(function() return function(self)
  -- TODO walk anchor hierarchy
  return __F(self).explicitlyProtected, __F(self).explicitlyProtected
end
 end)(),
["SetCollapsesLayout"]=function(self, a0) local f = __F(self) f.collapsesLayout = a0 end,
["SetIgnoreParentAlpha"]=function(self, a0) local f = __F(self) f.isIgnoringParentAlpha = a0 end,
["SetIgnoreParentScale"]=function(self, a0) local f = __F(self) f.isIgnoringParentScale = a0 end,
["SetMouseClickEnabled"]=function(self, a0) local f = __F(self) f.mouseClickEnabled = a0 end,
["SetMouseMotionEnabled"]=function(self, a0) local f = __F(self) f.mouseMotionEnabled = a0 end,
["DoesHyperlinkPropagateToParent"]=function(self) local f = __F(self) return f.hyperlinkPropagateToParent end,
["GetAttribute"]=(function() return function(self, arg1, arg2, ...)
  local attrs = __F(self).attributes
  if arg1 and not arg2 then
    return attrs[arg1]
  elseif not arg2 or select('#', ...) == 0 then
    local taint = _G.THETAINT and '\nLua Taint: ' .. _G.THETAINT or ''
    error('Arguments: ("name")' .. taint, 0)
  else
    arg1 = arg1 or ''
    local arg3 = (...) or ''
    local keys = {
      arg1 .. arg2 .. arg3,
      '*' .. arg2 .. arg3,
      arg1 .. arg2 .. '*',
      '*' .. arg2 .. '*',
      arg2,
    }
    for _, k in ipairs(keys) do
      if attrs[k] ~= nil then
        return attrs[k]
      end
    end
    return nil
  end
end
 end)(),
["GetChildren"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).children:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetDontSavePosition"]=function(self) local f = __F(self) return f.dontSavePosition end,
["GetEffectiveAlpha"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentAlpha then
    return __F(self).alpha
  else
    return __F(self).parent:GetEffectiveAlpha() * __F(self).alpha
  end
end
 end)(),
["GetFlattensRenderLayers"]=function(self) local f = __F(self) return f.flattensRenderLayers end,
["GetFrameLevel"]=function(self) local f = __F(self) return f.frameLevel end,
["GetFrameStrata"]=function(self) local f = __F(self) return f.frameStrata end,
["GetHitRectInsets"]=function(self) local f = __F(self) return f.hitLeft, f.hitRight, f.hitTop, f.hitBottom end,
["GetHyperlinksEnabled"]=function(self) local f = __F(self) return f.hyperlinksEnabled end,
["GetID"]=function(self) local f = __F(self) return f.id end,
["GetNumChildren"]=(function() return function(self)
  local n = 0
  for _ in __F(self).children:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetNumRegions"]=(function() return function(self)
  local n = 0
  for _ in __F(self).regions:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetPropagateKeyboardInput"]=function(self) local f = __F(self) return f.propagateKeyboardInput end,
["GetRegions"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).regions:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetResizeBounds"]=function(self) local f = __F(self) return f.minResizeWidth, f.minResizeHeight, f.maxResizeWidth, f.maxResizeHeight end,
["HasFixedFrameLevel"]=function(self) local f = __F(self) return f.hasFixedFrameLevel end,
["HasFixedFrameStrata"]=function(self) local f = __F(self) return f.hasFixedFrameStrata end,
["IsClampedToScreen"]=function(self) local f = __F(self) return f.isClampedToScreen end,
["IsMovable"]=function(self) local f = __F(self) return f.movable end,
["IsResizable"]=function(self) local f = __F(self) return f.resizable end,
["IsToplevel"]=function(self) local f = __F(self) return f.toplevel end,
["IsUserPlaced"]=function(self) local f = __F(self) return f.isUserPlaced end,
["SetAttributeNoHandler"]=(function() return function(self, name, value)
  __F(self).attributes[name] = value
end
 end)(),
["SetClampedToScreen"]=function(self, a0) local f = __F(self) f.isClampedToScreen = a0 end,
["SetDontSavePosition"]=function(self, a0) local f = __F(self) f.dontSavePosition = a0 end,
["SetFixedFrameLevel"]=function(self, a0) local f = __F(self) f.hasFixedFrameLevel = a0 end,
["SetFixedFrameStrata"]=function(self, a0) local f = __F(self) f.hasFixedFrameStrata = a0 end,
["SetFlattensRenderLayers"]=function(self, a0) local f = __F(self) f.flattensRenderLayers = a0 end,
["SetFrameLevel"]=(function() return function(self, level)
  __F(self).frameLevel = assert(tonumber(level), 'invalid level')
  for kid in __F(self).children:entries() do
    if not kid:HasFixedFrameLevel() then
      kid:SetFrameLevel(__F(self).frameLevel + 1)
    end
  end
end
 end)(),
["SetFrameStrata"]=function(self, a0) local f = __F(self) f.frameStrata = a0 end,
["SetHitRectInsets"]=function(self, a0, a1, a2, a3) local f = __F(self) f.hitLeft = a0 f.hitRight = a1 f.hitTop = a2 f.hitBottom = a3 end,
["SetHyperlinkPropagateToParent"]=function(self, a0) local f = __F(self) f.hyperlinkPropagateToParent = a0 end,
["SetHyperlinksEnabled"]=function(self, a0) local f = __F(self) f.hyperlinksEnabled = a0 end,
["SetID"]=function(self, a0) local f = __F(self) f.id = a0 end,
["SetMovable"]=function(self, a0) local f = __F(self) f.movable = a0 end,
["SetPropagateKeyboardInput"]=function(self, a0) local f = __F(self) f.propagateKeyboardInput = a0 end,
["SetResizable"]=function(self, a0) local f = __F(self) f.resizable = a0 end,
["SetResizeBounds"]=(function() return function(self, lw, lh, hw, hh)
  lw = assert(tonumber(lw))
  lh = assert(tonumber(lh))
  hw = tonumber(hw) or 0
  hh = tonumber(hh) or 0
  __F(self).minResizeWidth = lw
  __F(self).minResizeHeight = lh
  __F(self).maxResizeWidth = hw
  __F(self).maxResizeHeight = hh
end
 end)(),
["SetToplevel"]=function(self, a0) local f = __F(self) f.toplevel = a0 end,
["SetUserPlaced"]=function(self, a0) local f = __F(self) f.isUserPlaced = a0 end,
["GetAllowOverlappedModels"]=function(self) local f = __F(self) return f.allowOverlappedModels end,
["GetCameraFarClip"]=function(self) local f = __F(self) return f.cameraFarClip end,
["GetCameraFieldOfView"]=function(self) local f = __F(self) return f.cameraFieldOfView end,
["GetCameraNearClip"]=function(self) local f = __F(self) return f.cameraNearClip end,
["GetFogFar"]=function(self) local f = __F(self) return f.fogFar end,
["GetFogNear"]=function(self) local f = __F(self) return f.fogNear end,
["GetLightType"]=function(self) local f = __F(self) return f.lightType end,
["SetAllowOverlappedModels"]=function(self, a0) local f = __F(self) f.allowOverlappedModels = a0 end,
["SetCameraFarClip"]=function(self, a0) local f = __F(self) f.cameraFarClip = a0 end,
["SetCameraFieldOfView"]=function(self, a0) local f = __F(self) f.cameraFieldOfView = a0 end,
["SetCameraNearClip"]=function(self, a0) local f = __F(self) f.cameraNearClip = a0 end,
["SetFogFar"]=function(self, a0) local f = __F(self) f.fogFar = a0 end,
["SetFogNear"]=function(self, a0) local f = __F(self) f.fogNear = a0 end,
["SetLightType"]=function(self, a0) local f = __F(self) f.lightType = a0 end}
INIT["MovieFrame"] = {["forbidden"]=false,["alpha"]=1,["scale"]=1,["shown"]=true,["collapsesLayout"]=false,["dirty"]=false,["explicitlyProtected"]=false,["height"]=0,["isIgnoringParentAlpha"]=false,["isIgnoringParentScale"]=false,["mouseClickEnabled"]=false,["mouseMotionEnabled"]=false,["mouseWheelEnabled"]=false,["valid"]=false,["width"]=0,["dontSavePosition"]=false,["flattensRenderLayers"]=false,["frameLevel"]=0,["frameStrata"]="MEDIUM",["hasFixedFrameLevel"]=false,["hasFixedFrameStrata"]=false,["hitBottom"]=0,["hitLeft"]=0,["hitRight"]=0,["hitTop"]=0,["hyperlinkPropagateToParent"]=false,["hyperlinksEnabled"]=false,["id"]=0,["isClampedToScreen"]=false,["isUserPlaced"]=false,["maxResizeHeight"]=0,["maxResizeWidth"]=0,["minResizeHeight"]=0,["minResizeWidth"]=0,["movable"]=false,["propagateKeyboardInput"]=false,["resizable"]=false,["toplevel"]=false}
OT["MovieFrame"] = {["GetAnimationGroups"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).animationGroups:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetAlpha"]=function(self) local f = __F(self) return f.alpha end,
["GetScale"]=function(self) local f = __F(self) return f.scale end,
["IsShown"]=function(self) local f = __F(self) return f.shown end,
["SetAlpha"]=(function() return function(self, alpha)
  __F(self).alpha = alpha < 0 and 0 or alpha > 1 and 1 or alpha
end
 end)(),
["SetScale"]=(function() return function(self, scale)
  if scale > 0 then
    __F(self).scale = scale
  end
end
 end)(),
["CollapsesLayout"]=function(self) local f = __F(self) return f.collapsesLayout end,
["EnableMouse"]=(function() return function(self, value)
  __F(self).mouseClickEnabled = not not value
  __F(self).mouseMotionEnabled = not not value
end
 end)(),
["EnableMouseWheel"]=function(self, a0) local f = __F(self) f.mouseWheelEnabled = a0 end,
["GetEffectiveScale"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentScale then
    return __F(self).scale
  else
    return __F(self).parent:GetEffectiveScale() * __F(self).scale
  end
end
 end)(),
["IsIgnoringParentAlpha"]=function(self) local f = __F(self) return f.isIgnoringParentAlpha end,
["IsIgnoringParentScale"]=function(self) local f = __F(self) return f.isIgnoringParentScale end,
["IsMouseClickEnabled"]=function(self) local f = __F(self) return f.mouseClickEnabled end,
["IsMouseEnabled"]=(function() return function(self)
  return __F(self).mouseClickEnabled and __F(self).mouseMotionEnabled
end
 end)(),
["IsMouseMotionEnabled"]=function(self) local f = __F(self) return f.mouseMotionEnabled end,
["IsMouseWheelEnabled"]=function(self) local f = __F(self) return f.mouseWheelEnabled end,
["IsProtected"]=(function() return function(self)
  -- TODO walk anchor hierarchy
  return __F(self).explicitlyProtected, __F(self).explicitlyProtected
end
 end)(),
["SetCollapsesLayout"]=function(self, a0) local f = __F(self) f.collapsesLayout = a0 end,
["SetIgnoreParentAlpha"]=function(self, a0) local f = __F(self) f.isIgnoringParentAlpha = a0 end,
["SetIgnoreParentScale"]=function(self, a0) local f = __F(self) f.isIgnoringParentScale = a0 end,
["SetMouseClickEnabled"]=function(self, a0) local f = __F(self) f.mouseClickEnabled = a0 end,
["SetMouseMotionEnabled"]=function(self, a0) local f = __F(self) f.mouseMotionEnabled = a0 end,
["DoesHyperlinkPropagateToParent"]=function(self) local f = __F(self) return f.hyperlinkPropagateToParent end,
["GetAttribute"]=(function() return function(self, arg1, arg2, ...)
  local attrs = __F(self).attributes
  if arg1 and not arg2 then
    return attrs[arg1]
  elseif not arg2 or select('#', ...) == 0 then
    local taint = _G.THETAINT and '\nLua Taint: ' .. _G.THETAINT or ''
    error('Arguments: ("name")' .. taint, 0)
  else
    arg1 = arg1 or ''
    local arg3 = (...) or ''
    local keys = {
      arg1 .. arg2 .. arg3,
      '*' .. arg2 .. arg3,
      arg1 .. arg2 .. '*',
      '*' .. arg2 .. '*',
      arg2,
    }
    for _, k in ipairs(keys) do
      if attrs[k] ~= nil then
        return attrs[k]
      end
    end
    return nil
  end
end
 end)(),
["GetChildren"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).children:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetDontSavePosition"]=function(self) local f = __F(self) return f.dontSavePosition end,
["GetEffectiveAlpha"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentAlpha then
    return __F(self).alpha
  else
    return __F(self).parent:GetEffectiveAlpha() * __F(self).alpha
  end
end
 end)(),
["GetFlattensRenderLayers"]=function(self) local f = __F(self) return f.flattensRenderLayers end,
["GetFrameLevel"]=function(self) local f = __F(self) return f.frameLevel end,
["GetFrameStrata"]=function(self) local f = __F(self) return f.frameStrata end,
["GetHitRectInsets"]=function(self) local f = __F(self) return f.hitLeft, f.hitRight, f.hitTop, f.hitBottom end,
["GetHyperlinksEnabled"]=function(self) local f = __F(self) return f.hyperlinksEnabled end,
["GetID"]=function(self) local f = __F(self) return f.id end,
["GetNumChildren"]=(function() return function(self)
  local n = 0
  for _ in __F(self).children:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetNumRegions"]=(function() return function(self)
  local n = 0
  for _ in __F(self).regions:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetPropagateKeyboardInput"]=function(self) local f = __F(self) return f.propagateKeyboardInput end,
["GetRegions"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).regions:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetResizeBounds"]=function(self) local f = __F(self) return f.minResizeWidth, f.minResizeHeight, f.maxResizeWidth, f.maxResizeHeight end,
["HasFixedFrameLevel"]=function(self) local f = __F(self) return f.hasFixedFrameLevel end,
["HasFixedFrameStrata"]=function(self) local f = __F(self) return f.hasFixedFrameStrata end,
["IsClampedToScreen"]=function(self) local f = __F(self) return f.isClampedToScreen end,
["IsMovable"]=function(self) local f = __F(self) return f.movable end,
["IsResizable"]=function(self) local f = __F(self) return f.resizable end,
["IsToplevel"]=function(self) local f = __F(self) return f.toplevel end,
["IsUserPlaced"]=function(self) local f = __F(self) return f.isUserPlaced end,
["SetAttributeNoHandler"]=(function() return function(self, name, value)
  __F(self).attributes[name] = value
end
 end)(),
["SetClampedToScreen"]=function(self, a0) local f = __F(self) f.isClampedToScreen = a0 end,
["SetDontSavePosition"]=function(self, a0) local f = __F(self) f.dontSavePosition = a0 end,
["SetFixedFrameLevel"]=function(self, a0) local f = __F(self) f.hasFixedFrameLevel = a0 end,
["SetFixedFrameStrata"]=function(self, a0) local f = __F(self) f.hasFixedFrameStrata = a0 end,
["SetFlattensRenderLayers"]=function(self, a0) local f = __F(self) f.flattensRenderLayers = a0 end,
["SetFrameLevel"]=(function() return function(self, level)
  __F(self).frameLevel = assert(tonumber(level), 'invalid level')
  for kid in __F(self).children:entries() do
    if not kid:HasFixedFrameLevel() then
      kid:SetFrameLevel(__F(self).frameLevel + 1)
    end
  end
end
 end)(),
["SetFrameStrata"]=function(self, a0) local f = __F(self) f.frameStrata = a0 end,
["SetHitRectInsets"]=function(self, a0, a1, a2, a3) local f = __F(self) f.hitLeft = a0 f.hitRight = a1 f.hitTop = a2 f.hitBottom = a3 end,
["SetHyperlinkPropagateToParent"]=function(self, a0) local f = __F(self) f.hyperlinkPropagateToParent = a0 end,
["SetHyperlinksEnabled"]=function(self, a0) local f = __F(self) f.hyperlinksEnabled = a0 end,
["SetID"]=function(self, a0) local f = __F(self) f.id = a0 end,
["SetMovable"]=function(self, a0) local f = __F(self) f.movable = a0 end,
["SetPropagateKeyboardInput"]=function(self, a0) local f = __F(self) f.propagateKeyboardInput = a0 end,
["SetResizable"]=function(self, a0) local f = __F(self) f.resizable = a0 end,
["SetResizeBounds"]=(function() return function(self, lw, lh, hw, hh)
  lw = assert(tonumber(lw))
  lh = assert(tonumber(lh))
  hw = tonumber(hw) or 0
  hh = tonumber(hh) or 0
  __F(self).minResizeWidth = lw
  __F(self).minResizeHeight = lh
  __F(self).maxResizeWidth = hw
  __F(self).maxResizeHeight = hh
end
 end)(),
["SetToplevel"]=function(self, a0) local f = __F(self) f.toplevel = a0 end,
["SetUserPlaced"]=function(self, a0) local f = __F(self) f.isUserPlaced = a0 end}
INIT["OffScreenFrame"] = {["forbidden"]=false,["alpha"]=1,["scale"]=1,["shown"]=true,["collapsesLayout"]=false,["dirty"]=false,["explicitlyProtected"]=false,["height"]=0,["isIgnoringParentAlpha"]=false,["isIgnoringParentScale"]=false,["mouseClickEnabled"]=false,["mouseMotionEnabled"]=false,["mouseWheelEnabled"]=false,["valid"]=false,["width"]=0,["dontSavePosition"]=false,["flattensRenderLayers"]=false,["frameLevel"]=0,["frameStrata"]="MEDIUM",["hasFixedFrameLevel"]=false,["hasFixedFrameStrata"]=false,["hitBottom"]=0,["hitLeft"]=0,["hitRight"]=0,["hitTop"]=0,["hyperlinkPropagateToParent"]=false,["hyperlinksEnabled"]=false,["id"]=0,["isClampedToScreen"]=false,["isUserPlaced"]=false,["maxResizeHeight"]=0,["maxResizeWidth"]=0,["minResizeHeight"]=0,["minResizeWidth"]=0,["movable"]=false,["propagateKeyboardInput"]=false,["resizable"]=false,["toplevel"]=false,["maxSnapshots"]=1}
OT["OffScreenFrame"] = {["GetAnimationGroups"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).animationGroups:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetAlpha"]=function(self) local f = __F(self) return f.alpha end,
["GetScale"]=function(self) local f = __F(self) return f.scale end,
["IsShown"]=function(self) local f = __F(self) return f.shown end,
["SetAlpha"]=(function() return function(self, alpha)
  __F(self).alpha = alpha < 0 and 0 or alpha > 1 and 1 or alpha
end
 end)(),
["SetScale"]=(function() return function(self, scale)
  if scale > 0 then
    __F(self).scale = scale
  end
end
 end)(),
["CollapsesLayout"]=function(self) local f = __F(self) return f.collapsesLayout end,
["EnableMouse"]=(function() return function(self, value)
  __F(self).mouseClickEnabled = not not value
  __F(self).mouseMotionEnabled = not not value
end
 end)(),
["EnableMouseWheel"]=function(self, a0) local f = __F(self) f.mouseWheelEnabled = a0 end,
["GetEffectiveScale"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentScale then
    return __F(self).scale
  else
    return __F(self).parent:GetEffectiveScale() * __F(self).scale
  end
end
 end)(),
["IsIgnoringParentAlpha"]=function(self) local f = __F(self) return f.isIgnoringParentAlpha end,
["IsIgnoringParentScale"]=function(self) local f = __F(self) return f.isIgnoringParentScale end,
["IsMouseClickEnabled"]=function(self) local f = __F(self) return f.mouseClickEnabled end,
["IsMouseEnabled"]=(function() return function(self)
  return __F(self).mouseClickEnabled and __F(self).mouseMotionEnabled
end
 end)(),
["IsMouseMotionEnabled"]=function(self) local f = __F(self) return f.mouseMotionEnabled end,
["IsMouseWheelEnabled"]=function(self) local f = __F(self) return f.mouseWheelEnabled end,
["IsProtected"]=(function() return function(self)
  -- TODO walk anchor hierarchy
  return __F(self).explicitlyProtected, __F(self).explicitlyProtected
end
 end)(),
["SetCollapsesLayout"]=function(self, a0) local f = __F(self) f.collapsesLayout = a0 end,
["SetIgnoreParentAlpha"]=function(self, a0) local f = __F(self) f.isIgnoringParentAlpha = a0 end,
["SetIgnoreParentScale"]=function(self, a0) local f = __F(self) f.isIgnoringParentScale = a0 end,
["SetMouseClickEnabled"]=function(self, a0) local f = __F(self) f.mouseClickEnabled = a0 end,
["SetMouseMotionEnabled"]=function(self, a0) local f = __F(self) f.mouseMotionEnabled = a0 end,
["DoesHyperlinkPropagateToParent"]=function(self) local f = __F(self) return f.hyperlinkPropagateToParent end,
["GetAttribute"]=(function() return function(self, arg1, arg2, ...)
  local attrs = __F(self).attributes
  if arg1 and not arg2 then
    return attrs[arg1]
  elseif not arg2 or select('#', ...) == 0 then
    local taint = _G.THETAINT and '\nLua Taint: ' .. _G.THETAINT or ''
    error('Arguments: ("name")' .. taint, 0)
  else
    arg1 = arg1 or ''
    local arg3 = (...) or ''
    local keys = {
      arg1 .. arg2 .. arg3,
      '*' .. arg2 .. arg3,
      arg1 .. arg2 .. '*',
      '*' .. arg2 .. '*',
      arg2,
    }
    for _, k in ipairs(keys) do
      if attrs[k] ~= nil then
        return attrs[k]
      end
    end
    return nil
  end
end
 end)(),
["GetChildren"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).children:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetDontSavePosition"]=function(self) local f = __F(self) return f.dontSavePosition end,
["GetEffectiveAlpha"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentAlpha then
    return __F(self).alpha
  else
    return __F(self).parent:GetEffectiveAlpha() * __F(self).alpha
  end
end
 end)(),
["GetFlattensRenderLayers"]=function(self) local f = __F(self) return f.flattensRenderLayers end,
["GetFrameLevel"]=function(self) local f = __F(self) return f.frameLevel end,
["GetFrameStrata"]=function(self) local f = __F(self) return f.frameStrata end,
["GetHitRectInsets"]=function(self) local f = __F(self) return f.hitLeft, f.hitRight, f.hitTop, f.hitBottom end,
["GetHyperlinksEnabled"]=function(self) local f = __F(self) return f.hyperlinksEnabled end,
["GetID"]=function(self) local f = __F(self) return f.id end,
["GetNumChildren"]=(function() return function(self)
  local n = 0
  for _ in __F(self).children:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetNumRegions"]=(function() return function(self)
  local n = 0
  for _ in __F(self).regions:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetPropagateKeyboardInput"]=function(self) local f = __F(self) return f.propagateKeyboardInput end,
["GetRegions"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).regions:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetResizeBounds"]=function(self) local f = __F(self) return f.minResizeWidth, f.minResizeHeight, f.maxResizeWidth, f.maxResizeHeight end,
["HasFixedFrameLevel"]=function(self) local f = __F(self) return f.hasFixedFrameLevel end,
["HasFixedFrameStrata"]=function(self) local f = __F(self) return f.hasFixedFrameStrata end,
["IsClampedToScreen"]=function(self) local f = __F(self) return f.isClampedToScreen end,
["IsMovable"]=function(self) local f = __F(self) return f.movable end,
["IsResizable"]=function(self) local f = __F(self) return f.resizable end,
["IsToplevel"]=function(self) local f = __F(self) return f.toplevel end,
["IsUserPlaced"]=function(self) local f = __F(self) return f.isUserPlaced end,
["SetAttributeNoHandler"]=(function() return function(self, name, value)
  __F(self).attributes[name] = value
end
 end)(),
["SetClampedToScreen"]=function(self, a0) local f = __F(self) f.isClampedToScreen = a0 end,
["SetDontSavePosition"]=function(self, a0) local f = __F(self) f.dontSavePosition = a0 end,
["SetFixedFrameLevel"]=function(self, a0) local f = __F(self) f.hasFixedFrameLevel = a0 end,
["SetFixedFrameStrata"]=function(self, a0) local f = __F(self) f.hasFixedFrameStrata = a0 end,
["SetFlattensRenderLayers"]=function(self, a0) local f = __F(self) f.flattensRenderLayers = a0 end,
["SetFrameLevel"]=(function() return function(self, level)
  __F(self).frameLevel = assert(tonumber(level), 'invalid level')
  for kid in __F(self).children:entries() do
    if not kid:HasFixedFrameLevel() then
      kid:SetFrameLevel(__F(self).frameLevel + 1)
    end
  end
end
 end)(),
["SetFrameStrata"]=function(self, a0) local f = __F(self) f.frameStrata = a0 end,
["SetHitRectInsets"]=function(self, a0, a1, a2, a3) local f = __F(self) f.hitLeft = a0 f.hitRight = a1 f.hitTop = a2 f.hitBottom = a3 end,
["SetHyperlinkPropagateToParent"]=function(self, a0) local f = __F(self) f.hyperlinkPropagateToParent = a0 end,
["SetHyperlinksEnabled"]=function(self, a0) local f = __F(self) f.hyperlinksEnabled = a0 end,
["SetID"]=function(self, a0) local f = __F(self) f.id = a0 end,
["SetMovable"]=function(self, a0) local f = __F(self) f.movable = a0 end,
["SetPropagateKeyboardInput"]=function(self, a0) local f = __F(self) f.propagateKeyboardInput = a0 end,
["SetResizable"]=function(self, a0) local f = __F(self) f.resizable = a0 end,
["SetResizeBounds"]=(function() return function(self, lw, lh, hw, hh)
  lw = assert(tonumber(lw))
  lh = assert(tonumber(lh))
  hw = tonumber(hw) or 0
  hh = tonumber(hh) or 0
  __F(self).minResizeWidth = lw
  __F(self).minResizeHeight = lh
  __F(self).maxResizeWidth = hw
  __F(self).maxResizeHeight = hh
end
 end)(),
["SetToplevel"]=function(self, a0) local f = __F(self) f.toplevel = a0 end,
["SetUserPlaced"]=function(self, a0) local f = __F(self) f.isUserPlaced = a0 end,
["GetMaxSnapshots"]=function(self) local f = __F(self) return f.maxSnapshots end,
["SetMaxSnapshots"]=function(self, a0) local f = __F(self) f.maxSnapshots = a0 end}
INIT["ParentedObject"] = {["forbidden"]=false}
OT["ParentedObject"] = {["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end}
INIT["ParentedObjectBase"] = {["forbidden"]=false}
OT["ParentedObjectBase"] = {["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end}
INIT["Path"] = {["forbidden"]=false,["endDelay"]=0,["order"]=0,["smoothing"]="NONE",["smoothProgress"]=0,["startDelay"]=0,["curveType"]="NONE"}
OT["Path"] = {["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetEndDelay"]=function(self) local f = __F(self) return f.endDelay end,
["GetOrder"]=function(self) local f = __F(self) return f.order end,
["GetRegionParent"]=(function() return function(self)
  return __F(self).parent.parent
end
 end)(),
["GetSmoothing"]=function(self) local f = __F(self) return f.smoothing end,
["GetSmoothProgress"]=function(self) local f = __F(self) return f.smoothProgress end,
["GetStartDelay"]=function(self) local f = __F(self) return f.startDelay end,
["GetTarget"]=(function() return function(self)
  -- TODO decouple from this default
  return __F(self).parent.parent
end
 end)(),
["SetOrder"]=function(self, a0) local f = __F(self) f.order = a0 end,
["SetSmoothing"]=function(self, a0) local f = __F(self) f.smoothing = a0 end,
["SetSmoothProgress"]=function(self, a0) local f = __F(self) f.smoothProgress = a0 end,
["GetControlPoints"]=(function() return function(self)
  -- Ordering not modeled yet: a real client doesn't return these in plain
  -- insertion order (needs a deep dive to distinguish "sorted by order"
  -- from "reverse order of creation", among other possibilities).
  local ret = {}
  for kid in __F(self).controlPoints:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetCurveType"]=function(self) local f = __F(self) return f.curveType end,
["SetCurveType"]=function(self, a0) local f = __F(self) f.curveType = a0 end}
INIT["PlayerModel"] = {["forbidden"]=false,["alpha"]=1,["scale"]=1,["shown"]=true,["collapsesLayout"]=false,["dirty"]=false,["explicitlyProtected"]=false,["height"]=0,["isIgnoringParentAlpha"]=false,["isIgnoringParentScale"]=false,["mouseClickEnabled"]=false,["mouseMotionEnabled"]=false,["mouseWheelEnabled"]=false,["valid"]=false,["width"]=0,["dontSavePosition"]=false,["flattensRenderLayers"]=false,["frameLevel"]=0,["frameStrata"]="MEDIUM",["hasFixedFrameLevel"]=false,["hasFixedFrameStrata"]=false,["hitBottom"]=0,["hitLeft"]=0,["hitRight"]=0,["hitTop"]=0,["hyperlinkPropagateToParent"]=false,["hyperlinksEnabled"]=false,["id"]=0,["isClampedToScreen"]=false,["isUserPlaced"]=false,["maxResizeHeight"]=0,["maxResizeWidth"]=0,["minResizeHeight"]=0,["minResizeWidth"]=0,["movable"]=false,["propagateKeyboardInput"]=false,["resizable"]=false,["toplevel"]=false,["cameraDistance"]=0,["cameraFacing"]=0,["cameraRoll"]=0,["desaturation"]=0,["facing"]=0,["fogFar"]=1,["fogNear"]=0,["modelAlpha"]=1,["modelScale"]=1,["paused"]=false,["pitch"]=0,["roll"]=0,["shadowEffect"]=0,["doBlend"]=true,["keepModelOnHide"]=false}
OT["PlayerModel"] = {["GetAnimationGroups"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).animationGroups:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetAlpha"]=function(self) local f = __F(self) return f.alpha end,
["GetScale"]=function(self) local f = __F(self) return f.scale end,
["IsShown"]=function(self) local f = __F(self) return f.shown end,
["SetAlpha"]=(function() return function(self, alpha)
  __F(self).alpha = alpha < 0 and 0 or alpha > 1 and 1 or alpha
end
 end)(),
["SetScale"]=(function() return function(self, scale)
  if scale > 0 then
    __F(self).scale = scale
  end
end
 end)(),
["CollapsesLayout"]=function(self) local f = __F(self) return f.collapsesLayout end,
["EnableMouse"]=(function() return function(self, value)
  __F(self).mouseClickEnabled = not not value
  __F(self).mouseMotionEnabled = not not value
end
 end)(),
["EnableMouseWheel"]=function(self, a0) local f = __F(self) f.mouseWheelEnabled = a0 end,
["GetEffectiveScale"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentScale then
    return __F(self).scale
  else
    return __F(self).parent:GetEffectiveScale() * __F(self).scale
  end
end
 end)(),
["IsIgnoringParentAlpha"]=function(self) local f = __F(self) return f.isIgnoringParentAlpha end,
["IsIgnoringParentScale"]=function(self) local f = __F(self) return f.isIgnoringParentScale end,
["IsMouseClickEnabled"]=function(self) local f = __F(self) return f.mouseClickEnabled end,
["IsMouseEnabled"]=(function() return function(self)
  return __F(self).mouseClickEnabled and __F(self).mouseMotionEnabled
end
 end)(),
["IsMouseMotionEnabled"]=function(self) local f = __F(self) return f.mouseMotionEnabled end,
["IsMouseWheelEnabled"]=function(self) local f = __F(self) return f.mouseWheelEnabled end,
["IsProtected"]=(function() return function(self)
  -- TODO walk anchor hierarchy
  return __F(self).explicitlyProtected, __F(self).explicitlyProtected
end
 end)(),
["SetCollapsesLayout"]=function(self, a0) local f = __F(self) f.collapsesLayout = a0 end,
["SetIgnoreParentAlpha"]=function(self, a0) local f = __F(self) f.isIgnoringParentAlpha = a0 end,
["SetIgnoreParentScale"]=function(self, a0) local f = __F(self) f.isIgnoringParentScale = a0 end,
["SetMouseClickEnabled"]=function(self, a0) local f = __F(self) f.mouseClickEnabled = a0 end,
["SetMouseMotionEnabled"]=function(self, a0) local f = __F(self) f.mouseMotionEnabled = a0 end,
["DoesHyperlinkPropagateToParent"]=function(self) local f = __F(self) return f.hyperlinkPropagateToParent end,
["GetAttribute"]=(function() return function(self, arg1, arg2, ...)
  local attrs = __F(self).attributes
  if arg1 and not arg2 then
    return attrs[arg1]
  elseif not arg2 or select('#', ...) == 0 then
    local taint = _G.THETAINT and '\nLua Taint: ' .. _G.THETAINT or ''
    error('Arguments: ("name")' .. taint, 0)
  else
    arg1 = arg1 or ''
    local arg3 = (...) or ''
    local keys = {
      arg1 .. arg2 .. arg3,
      '*' .. arg2 .. arg3,
      arg1 .. arg2 .. '*',
      '*' .. arg2 .. '*',
      arg2,
    }
    for _, k in ipairs(keys) do
      if attrs[k] ~= nil then
        return attrs[k]
      end
    end
    return nil
  end
end
 end)(),
["GetChildren"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).children:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetDontSavePosition"]=function(self) local f = __F(self) return f.dontSavePosition end,
["GetEffectiveAlpha"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentAlpha then
    return __F(self).alpha
  else
    return __F(self).parent:GetEffectiveAlpha() * __F(self).alpha
  end
end
 end)(),
["GetFlattensRenderLayers"]=function(self) local f = __F(self) return f.flattensRenderLayers end,
["GetFrameLevel"]=function(self) local f = __F(self) return f.frameLevel end,
["GetFrameStrata"]=function(self) local f = __F(self) return f.frameStrata end,
["GetHitRectInsets"]=function(self) local f = __F(self) return f.hitLeft, f.hitRight, f.hitTop, f.hitBottom end,
["GetHyperlinksEnabled"]=function(self) local f = __F(self) return f.hyperlinksEnabled end,
["GetID"]=function(self) local f = __F(self) return f.id end,
["GetNumChildren"]=(function() return function(self)
  local n = 0
  for _ in __F(self).children:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetNumRegions"]=(function() return function(self)
  local n = 0
  for _ in __F(self).regions:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetPropagateKeyboardInput"]=function(self) local f = __F(self) return f.propagateKeyboardInput end,
["GetRegions"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).regions:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetResizeBounds"]=function(self) local f = __F(self) return f.minResizeWidth, f.minResizeHeight, f.maxResizeWidth, f.maxResizeHeight end,
["HasFixedFrameLevel"]=function(self) local f = __F(self) return f.hasFixedFrameLevel end,
["HasFixedFrameStrata"]=function(self) local f = __F(self) return f.hasFixedFrameStrata end,
["IsClampedToScreen"]=function(self) local f = __F(self) return f.isClampedToScreen end,
["IsMovable"]=function(self) local f = __F(self) return f.movable end,
["IsResizable"]=function(self) local f = __F(self) return f.resizable end,
["IsToplevel"]=function(self) local f = __F(self) return f.toplevel end,
["IsUserPlaced"]=function(self) local f = __F(self) return f.isUserPlaced end,
["SetAttributeNoHandler"]=(function() return function(self, name, value)
  __F(self).attributes[name] = value
end
 end)(),
["SetClampedToScreen"]=function(self, a0) local f = __F(self) f.isClampedToScreen = a0 end,
["SetDontSavePosition"]=function(self, a0) local f = __F(self) f.dontSavePosition = a0 end,
["SetFixedFrameLevel"]=function(self, a0) local f = __F(self) f.hasFixedFrameLevel = a0 end,
["SetFixedFrameStrata"]=function(self, a0) local f = __F(self) f.hasFixedFrameStrata = a0 end,
["SetFlattensRenderLayers"]=function(self, a0) local f = __F(self) f.flattensRenderLayers = a0 end,
["SetFrameLevel"]=(function() return function(self, level)
  __F(self).frameLevel = assert(tonumber(level), 'invalid level')
  for kid in __F(self).children:entries() do
    if not kid:HasFixedFrameLevel() then
      kid:SetFrameLevel(__F(self).frameLevel + 1)
    end
  end
end
 end)(),
["SetFrameStrata"]=function(self, a0) local f = __F(self) f.frameStrata = a0 end,
["SetHitRectInsets"]=function(self, a0, a1, a2, a3) local f = __F(self) f.hitLeft = a0 f.hitRight = a1 f.hitTop = a2 f.hitBottom = a3 end,
["SetHyperlinkPropagateToParent"]=function(self, a0) local f = __F(self) f.hyperlinkPropagateToParent = a0 end,
["SetHyperlinksEnabled"]=function(self, a0) local f = __F(self) f.hyperlinksEnabled = a0 end,
["SetID"]=function(self, a0) local f = __F(self) f.id = a0 end,
["SetMovable"]=function(self, a0) local f = __F(self) f.movable = a0 end,
["SetPropagateKeyboardInput"]=function(self, a0) local f = __F(self) f.propagateKeyboardInput = a0 end,
["SetResizable"]=function(self, a0) local f = __F(self) f.resizable = a0 end,
["SetResizeBounds"]=(function() return function(self, lw, lh, hw, hh)
  lw = assert(tonumber(lw))
  lh = assert(tonumber(lh))
  hw = tonumber(hw) or 0
  hh = tonumber(hh) or 0
  __F(self).minResizeWidth = lw
  __F(self).minResizeHeight = lh
  __F(self).maxResizeWidth = hw
  __F(self).maxResizeHeight = hh
end
 end)(),
["SetToplevel"]=function(self, a0) local f = __F(self) f.toplevel = a0 end,
["SetUserPlaced"]=function(self, a0) local f = __F(self) f.isUserPlaced = a0 end,
["GetCameraDistance"]=function(self) local f = __F(self) return f.cameraDistance end,
["GetCameraFacing"]=function(self) local f = __F(self) return f.cameraFacing end,
["GetCameraRoll"]=function(self) local f = __F(self) return f.cameraRoll end,
["GetDesaturation"]=function(self) local f = __F(self) return f.desaturation end,
["GetFacing"]=function(self) local f = __F(self) return f.facing end,
["GetFogFar"]=function(self) local f = __F(self) return f.fogFar end,
["GetFogNear"]=function(self) local f = __F(self) return f.fogNear end,
["GetModelAlpha"]=function(self) local f = __F(self) return f.modelAlpha end,
["GetModelScale"]=function(self) local f = __F(self) return f.modelScale end,
["GetPaused"]=function(self) local f = __F(self) return f.paused end,
["GetPitch"]=function(self) local f = __F(self) return f.pitch end,
["GetRoll"]=function(self) local f = __F(self) return f.roll end,
["GetShadowEffect"]=function(self) local f = __F(self) return f.shadowEffect end,
["SetCameraDistance"]=function(self, a0) local f = __F(self) f.cameraDistance = a0 end,
["SetCameraFacing"]=function(self, a0) local f = __F(self) f.cameraFacing = a0 end,
["SetCameraRoll"]=function(self, a0) local f = __F(self) f.cameraRoll = a0 end,
["SetDesaturation"]=function(self, a0) local f = __F(self) f.desaturation = a0 end,
["SetFacing"]=function(self, a0) local f = __F(self) f.facing = a0 end,
["SetFogFar"]=function(self, a0) local f = __F(self) f.fogFar = a0 end,
["SetFogNear"]=function(self, a0) local f = __F(self) f.fogNear = a0 end,
["SetModelAlpha"]=function(self, a0) local f = __F(self) f.modelAlpha = a0 end,
["SetModelScale"]=function(self, a0) local f = __F(self) f.modelScale = a0 end,
["SetPaused"]=function(self, a0) local f = __F(self) f.paused = a0 end,
["SetPitch"]=function(self, a0) local f = __F(self) f.pitch = a0 end,
["SetRoll"]=function(self, a0) local f = __F(self) f.roll = a0 end,
["SetShadowEffect"]=function(self, a0) local f = __F(self) f.shadowEffect = a0 end,
["GetDoBlend"]=function(self) local f = __F(self) return f.doBlend end,
["GetKeepModelOnHide"]=function(self) local f = __F(self) return f.keepModelOnHide end,
["SetDoBlend"]=function(self, a0) local f = __F(self) f.doBlend = a0 end,
["SetKeepModelOnHide"]=function(self, a0) local f = __F(self) f.keepModelOnHide = a0 end}
INIT["POIFrame"] = {["mapID"]=0}
OT["POIFrame"] = {["GetMapID"]=function(self) local f = __F(self) return f.mapID end,
["SetMapID"]=function(self, a0) local f = __F(self) f.mapID = a0 end}
INIT["QuestPOIFrame"] = {["forbidden"]=false,["alpha"]=1,["scale"]=1,["shown"]=true,["collapsesLayout"]=false,["dirty"]=false,["explicitlyProtected"]=false,["height"]=0,["isIgnoringParentAlpha"]=false,["isIgnoringParentScale"]=false,["mouseClickEnabled"]=false,["mouseMotionEnabled"]=false,["mouseWheelEnabled"]=false,["valid"]=false,["width"]=0,["dontSavePosition"]=false,["flattensRenderLayers"]=false,["frameLevel"]=0,["frameStrata"]="MEDIUM",["hasFixedFrameLevel"]=false,["hasFixedFrameStrata"]=false,["hitBottom"]=0,["hitLeft"]=0,["hitRight"]=0,["hitTop"]=0,["hyperlinkPropagateToParent"]=false,["hyperlinksEnabled"]=false,["id"]=0,["isClampedToScreen"]=false,["isUserPlaced"]=false,["maxResizeHeight"]=0,["maxResizeWidth"]=0,["minResizeHeight"]=0,["minResizeWidth"]=0,["movable"]=false,["propagateKeyboardInput"]=false,["resizable"]=false,["toplevel"]=false,["mapID"]=0}
OT["QuestPOIFrame"] = {["GetAnimationGroups"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).animationGroups:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetAlpha"]=function(self) local f = __F(self) return f.alpha end,
["GetScale"]=function(self) local f = __F(self) return f.scale end,
["IsShown"]=function(self) local f = __F(self) return f.shown end,
["SetAlpha"]=(function() return function(self, alpha)
  __F(self).alpha = alpha < 0 and 0 or alpha > 1 and 1 or alpha
end
 end)(),
["SetScale"]=(function() return function(self, scale)
  if scale > 0 then
    __F(self).scale = scale
  end
end
 end)(),
["CollapsesLayout"]=function(self) local f = __F(self) return f.collapsesLayout end,
["EnableMouse"]=(function() return function(self, value)
  __F(self).mouseClickEnabled = not not value
  __F(self).mouseMotionEnabled = not not value
end
 end)(),
["EnableMouseWheel"]=function(self, a0) local f = __F(self) f.mouseWheelEnabled = a0 end,
["GetEffectiveScale"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentScale then
    return __F(self).scale
  else
    return __F(self).parent:GetEffectiveScale() * __F(self).scale
  end
end
 end)(),
["IsIgnoringParentAlpha"]=function(self) local f = __F(self) return f.isIgnoringParentAlpha end,
["IsIgnoringParentScale"]=function(self) local f = __F(self) return f.isIgnoringParentScale end,
["IsMouseClickEnabled"]=function(self) local f = __F(self) return f.mouseClickEnabled end,
["IsMouseEnabled"]=(function() return function(self)
  return __F(self).mouseClickEnabled and __F(self).mouseMotionEnabled
end
 end)(),
["IsMouseMotionEnabled"]=function(self) local f = __F(self) return f.mouseMotionEnabled end,
["IsMouseWheelEnabled"]=function(self) local f = __F(self) return f.mouseWheelEnabled end,
["IsProtected"]=(function() return function(self)
  -- TODO walk anchor hierarchy
  return __F(self).explicitlyProtected, __F(self).explicitlyProtected
end
 end)(),
["SetCollapsesLayout"]=function(self, a0) local f = __F(self) f.collapsesLayout = a0 end,
["SetIgnoreParentAlpha"]=function(self, a0) local f = __F(self) f.isIgnoringParentAlpha = a0 end,
["SetIgnoreParentScale"]=function(self, a0) local f = __F(self) f.isIgnoringParentScale = a0 end,
["SetMouseClickEnabled"]=function(self, a0) local f = __F(self) f.mouseClickEnabled = a0 end,
["SetMouseMotionEnabled"]=function(self, a0) local f = __F(self) f.mouseMotionEnabled = a0 end,
["DoesHyperlinkPropagateToParent"]=function(self) local f = __F(self) return f.hyperlinkPropagateToParent end,
["GetAttribute"]=(function() return function(self, arg1, arg2, ...)
  local attrs = __F(self).attributes
  if arg1 and not arg2 then
    return attrs[arg1]
  elseif not arg2 or select('#', ...) == 0 then
    local taint = _G.THETAINT and '\nLua Taint: ' .. _G.THETAINT or ''
    error('Arguments: ("name")' .. taint, 0)
  else
    arg1 = arg1 or ''
    local arg3 = (...) or ''
    local keys = {
      arg1 .. arg2 .. arg3,
      '*' .. arg2 .. arg3,
      arg1 .. arg2 .. '*',
      '*' .. arg2 .. '*',
      arg2,
    }
    for _, k in ipairs(keys) do
      if attrs[k] ~= nil then
        return attrs[k]
      end
    end
    return nil
  end
end
 end)(),
["GetChildren"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).children:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetDontSavePosition"]=function(self) local f = __F(self) return f.dontSavePosition end,
["GetEffectiveAlpha"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentAlpha then
    return __F(self).alpha
  else
    return __F(self).parent:GetEffectiveAlpha() * __F(self).alpha
  end
end
 end)(),
["GetFlattensRenderLayers"]=function(self) local f = __F(self) return f.flattensRenderLayers end,
["GetFrameLevel"]=function(self) local f = __F(self) return f.frameLevel end,
["GetFrameStrata"]=function(self) local f = __F(self) return f.frameStrata end,
["GetHitRectInsets"]=function(self) local f = __F(self) return f.hitLeft, f.hitRight, f.hitTop, f.hitBottom end,
["GetHyperlinksEnabled"]=function(self) local f = __F(self) return f.hyperlinksEnabled end,
["GetID"]=function(self) local f = __F(self) return f.id end,
["GetNumChildren"]=(function() return function(self)
  local n = 0
  for _ in __F(self).children:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetNumRegions"]=(function() return function(self)
  local n = 0
  for _ in __F(self).regions:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetPropagateKeyboardInput"]=function(self) local f = __F(self) return f.propagateKeyboardInput end,
["GetRegions"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).regions:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetResizeBounds"]=function(self) local f = __F(self) return f.minResizeWidth, f.minResizeHeight, f.maxResizeWidth, f.maxResizeHeight end,
["HasFixedFrameLevel"]=function(self) local f = __F(self) return f.hasFixedFrameLevel end,
["HasFixedFrameStrata"]=function(self) local f = __F(self) return f.hasFixedFrameStrata end,
["IsClampedToScreen"]=function(self) local f = __F(self) return f.isClampedToScreen end,
["IsMovable"]=function(self) local f = __F(self) return f.movable end,
["IsResizable"]=function(self) local f = __F(self) return f.resizable end,
["IsToplevel"]=function(self) local f = __F(self) return f.toplevel end,
["IsUserPlaced"]=function(self) local f = __F(self) return f.isUserPlaced end,
["SetAttributeNoHandler"]=(function() return function(self, name, value)
  __F(self).attributes[name] = value
end
 end)(),
["SetClampedToScreen"]=function(self, a0) local f = __F(self) f.isClampedToScreen = a0 end,
["SetDontSavePosition"]=function(self, a0) local f = __F(self) f.dontSavePosition = a0 end,
["SetFixedFrameLevel"]=function(self, a0) local f = __F(self) f.hasFixedFrameLevel = a0 end,
["SetFixedFrameStrata"]=function(self, a0) local f = __F(self) f.hasFixedFrameStrata = a0 end,
["SetFlattensRenderLayers"]=function(self, a0) local f = __F(self) f.flattensRenderLayers = a0 end,
["SetFrameLevel"]=(function() return function(self, level)
  __F(self).frameLevel = assert(tonumber(level), 'invalid level')
  for kid in __F(self).children:entries() do
    if not kid:HasFixedFrameLevel() then
      kid:SetFrameLevel(__F(self).frameLevel + 1)
    end
  end
end
 end)(),
["SetFrameStrata"]=function(self, a0) local f = __F(self) f.frameStrata = a0 end,
["SetHitRectInsets"]=function(self, a0, a1, a2, a3) local f = __F(self) f.hitLeft = a0 f.hitRight = a1 f.hitTop = a2 f.hitBottom = a3 end,
["SetHyperlinkPropagateToParent"]=function(self, a0) local f = __F(self) f.hyperlinkPropagateToParent = a0 end,
["SetHyperlinksEnabled"]=function(self, a0) local f = __F(self) f.hyperlinksEnabled = a0 end,
["SetID"]=function(self, a0) local f = __F(self) f.id = a0 end,
["SetMovable"]=function(self, a0) local f = __F(self) f.movable = a0 end,
["SetPropagateKeyboardInput"]=function(self, a0) local f = __F(self) f.propagateKeyboardInput = a0 end,
["SetResizable"]=function(self, a0) local f = __F(self) f.resizable = a0 end,
["SetResizeBounds"]=(function() return function(self, lw, lh, hw, hh)
  lw = assert(tonumber(lw))
  lh = assert(tonumber(lh))
  hw = tonumber(hw) or 0
  hh = tonumber(hh) or 0
  __F(self).minResizeWidth = lw
  __F(self).minResizeHeight = lh
  __F(self).maxResizeWidth = hw
  __F(self).maxResizeHeight = hh
end
 end)(),
["SetToplevel"]=function(self, a0) local f = __F(self) f.toplevel = a0 end,
["SetUserPlaced"]=function(self, a0) local f = __F(self) f.isUserPlaced = a0 end,
["GetMapID"]=function(self) local f = __F(self) return f.mapID end,
["SetMapID"]=function(self, a0) local f = __F(self) f.mapID = a0 end}
INIT["RadialProgress"] = {["forbidden"]=false,["endDelay"]=0,["order"]=0,["smoothing"]="NONE",["smoothProgress"]=0,["startDelay"]=0}
OT["RadialProgress"] = {["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetEndDelay"]=function(self) local f = __F(self) return f.endDelay end,
["GetOrder"]=function(self) local f = __F(self) return f.order end,
["GetRegionParent"]=(function() return function(self)
  return __F(self).parent.parent
end
 end)(),
["GetSmoothing"]=function(self) local f = __F(self) return f.smoothing end,
["GetSmoothProgress"]=function(self) local f = __F(self) return f.smoothProgress end,
["GetStartDelay"]=function(self) local f = __F(self) return f.startDelay end,
["GetTarget"]=(function() return function(self)
  -- TODO decouple from this default
  return __F(self).parent.parent
end
 end)(),
["SetOrder"]=function(self, a0) local f = __F(self) f.order = a0 end,
["SetSmoothing"]=function(self, a0) local f = __F(self) f.smoothing = a0 end,
["SetSmoothProgress"]=function(self, a0) local f = __F(self) f.smoothProgress = a0 end}
INIT["Region"] = {["forbidden"]=false,["alpha"]=1,["scale"]=1,["shown"]=true,["collapsesLayout"]=false,["dirty"]=false,["explicitlyProtected"]=false,["height"]=0,["isIgnoringParentAlpha"]=false,["isIgnoringParentScale"]=false,["mouseClickEnabled"]=false,["mouseMotionEnabled"]=false,["mouseWheelEnabled"]=false,["valid"]=false,["width"]=0}
OT["Region"] = {["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetAlpha"]=function(self) local f = __F(self) return f.alpha end,
["GetScale"]=function(self) local f = __F(self) return f.scale end,
["IsShown"]=function(self) local f = __F(self) return f.shown end,
["SetAlpha"]=(function() return function(self, alpha)
  __F(self).alpha = alpha < 0 and 0 or alpha > 1 and 1 or alpha
end
 end)(),
["SetScale"]=(function() return function(self, scale)
  if scale > 0 then
    __F(self).scale = scale
  end
end
 end)(),
["CollapsesLayout"]=function(self) local f = __F(self) return f.collapsesLayout end,
["EnableMouse"]=(function() return function(self, value)
  __F(self).mouseClickEnabled = not not value
  __F(self).mouseMotionEnabled = not not value
end
 end)(),
["EnableMouseWheel"]=function(self, a0) local f = __F(self) f.mouseWheelEnabled = a0 end,
["GetEffectiveScale"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentScale then
    return __F(self).scale
  else
    return __F(self).parent:GetEffectiveScale() * __F(self).scale
  end
end
 end)(),
["IsIgnoringParentAlpha"]=function(self) local f = __F(self) return f.isIgnoringParentAlpha end,
["IsIgnoringParentScale"]=function(self) local f = __F(self) return f.isIgnoringParentScale end,
["IsMouseClickEnabled"]=function(self) local f = __F(self) return f.mouseClickEnabled end,
["IsMouseEnabled"]=(function() return function(self)
  return __F(self).mouseClickEnabled and __F(self).mouseMotionEnabled
end
 end)(),
["IsMouseMotionEnabled"]=function(self) local f = __F(self) return f.mouseMotionEnabled end,
["IsMouseWheelEnabled"]=function(self) local f = __F(self) return f.mouseWheelEnabled end,
["IsProtected"]=(function() return function(self)
  -- TODO walk anchor hierarchy
  return __F(self).explicitlyProtected, __F(self).explicitlyProtected
end
 end)(),
["SetCollapsesLayout"]=function(self, a0) local f = __F(self) f.collapsesLayout = a0 end,
["SetIgnoreParentAlpha"]=function(self, a0) local f = __F(self) f.isIgnoringParentAlpha = a0 end,
["SetIgnoreParentScale"]=function(self, a0) local f = __F(self) f.isIgnoringParentScale = a0 end,
["SetMouseClickEnabled"]=function(self, a0) local f = __F(self) f.mouseClickEnabled = a0 end,
["SetMouseMotionEnabled"]=function(self, a0) local f = __F(self) f.mouseMotionEnabled = a0 end}
INIT["RegionBase"] = {["alpha"]=1,["scale"]=1,["shown"]=true}
OT["RegionBase"] = {["GetAlpha"]=function(self) local f = __F(self) return f.alpha end,
["GetScale"]=function(self) local f = __F(self) return f.scale end,
["IsShown"]=function(self) local f = __F(self) return f.shown end,
["SetAlpha"]=(function() return function(self, alpha)
  __F(self).alpha = alpha < 0 and 0 or alpha > 1 and 1 or alpha
end
 end)(),
["SetScale"]=(function() return function(self, scale)
  if scale > 0 then
    __F(self).scale = scale
  end
end
 end)()}
INIT["Rotation"] = {["forbidden"]=false,["endDelay"]=0,["order"]=0,["smoothing"]="NONE",["smoothProgress"]=0,["startDelay"]=0,["degrees"]=0,["radians"]=0}
OT["Rotation"] = {["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetEndDelay"]=function(self) local f = __F(self) return f.endDelay end,
["GetOrder"]=function(self) local f = __F(self) return f.order end,
["GetRegionParent"]=(function() return function(self)
  return __F(self).parent.parent
end
 end)(),
["GetSmoothing"]=function(self) local f = __F(self) return f.smoothing end,
["GetSmoothProgress"]=function(self) local f = __F(self) return f.smoothProgress end,
["GetStartDelay"]=function(self) local f = __F(self) return f.startDelay end,
["GetTarget"]=(function() return function(self)
  -- TODO decouple from this default
  return __F(self).parent.parent
end
 end)(),
["SetOrder"]=function(self, a0) local f = __F(self) f.order = a0 end,
["SetSmoothing"]=function(self, a0) local f = __F(self) f.smoothing = a0 end,
["SetSmoothProgress"]=function(self, a0) local f = __F(self) f.smoothProgress = a0 end,
["GetDegrees"]=function(self) local f = __F(self) return f.degrees end,
["GetRadians"]=function(self) local f = __F(self) return f.radians end,
["SetDegrees"]=function(self, a0) local f = __F(self) f.degrees = a0 end,
["SetRadians"]=function(self, a0) local f = __F(self) f.radians = a0 end}
INIT["Scale"] = {["forbidden"]=false,["endDelay"]=0,["order"]=0,["smoothing"]="NONE",["smoothProgress"]=0,["startDelay"]=0,["originPoint"]="CENTER",["originX"]=0,["originY"]=0}
OT["Scale"] = {["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetEndDelay"]=function(self) local f = __F(self) return f.endDelay end,
["GetOrder"]=function(self) local f = __F(self) return f.order end,
["GetRegionParent"]=(function() return function(self)
  return __F(self).parent.parent
end
 end)(),
["GetSmoothing"]=function(self) local f = __F(self) return f.smoothing end,
["GetSmoothProgress"]=function(self) local f = __F(self) return f.smoothProgress end,
["GetStartDelay"]=function(self) local f = __F(self) return f.startDelay end,
["GetTarget"]=(function() return function(self)
  -- TODO decouple from this default
  return __F(self).parent.parent
end
 end)(),
["SetOrder"]=function(self, a0) local f = __F(self) f.order = a0 end,
["SetSmoothing"]=function(self, a0) local f = __F(self) f.smoothing = a0 end,
["SetSmoothProgress"]=function(self, a0) local f = __F(self) f.smoothProgress = a0 end,
["GetOrigin"]=function(self) local f = __F(self) return f.originPoint, f.originX, f.originY end,
["SetOrigin"]=function(self, a0, a1, a2) local f = __F(self) f.originPoint = a0 f.originX = a1 f.originY = a2 end}
INIT["ScenarioPOIFrame"] = {["forbidden"]=false,["alpha"]=1,["scale"]=1,["shown"]=true,["collapsesLayout"]=false,["dirty"]=false,["explicitlyProtected"]=false,["height"]=0,["isIgnoringParentAlpha"]=false,["isIgnoringParentScale"]=false,["mouseClickEnabled"]=false,["mouseMotionEnabled"]=false,["mouseWheelEnabled"]=false,["valid"]=false,["width"]=0,["dontSavePosition"]=false,["flattensRenderLayers"]=false,["frameLevel"]=0,["frameStrata"]="MEDIUM",["hasFixedFrameLevel"]=false,["hasFixedFrameStrata"]=false,["hitBottom"]=0,["hitLeft"]=0,["hitRight"]=0,["hitTop"]=0,["hyperlinkPropagateToParent"]=false,["hyperlinksEnabled"]=false,["id"]=0,["isClampedToScreen"]=false,["isUserPlaced"]=false,["maxResizeHeight"]=0,["maxResizeWidth"]=0,["minResizeHeight"]=0,["minResizeWidth"]=0,["movable"]=false,["propagateKeyboardInput"]=false,["resizable"]=false,["toplevel"]=false,["mapID"]=0}
OT["ScenarioPOIFrame"] = {["GetAnimationGroups"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).animationGroups:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetAlpha"]=function(self) local f = __F(self) return f.alpha end,
["GetScale"]=function(self) local f = __F(self) return f.scale end,
["IsShown"]=function(self) local f = __F(self) return f.shown end,
["SetAlpha"]=(function() return function(self, alpha)
  __F(self).alpha = alpha < 0 and 0 or alpha > 1 and 1 or alpha
end
 end)(),
["SetScale"]=(function() return function(self, scale)
  if scale > 0 then
    __F(self).scale = scale
  end
end
 end)(),
["CollapsesLayout"]=function(self) local f = __F(self) return f.collapsesLayout end,
["EnableMouse"]=(function() return function(self, value)
  __F(self).mouseClickEnabled = not not value
  __F(self).mouseMotionEnabled = not not value
end
 end)(),
["EnableMouseWheel"]=function(self, a0) local f = __F(self) f.mouseWheelEnabled = a0 end,
["GetEffectiveScale"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentScale then
    return __F(self).scale
  else
    return __F(self).parent:GetEffectiveScale() * __F(self).scale
  end
end
 end)(),
["IsIgnoringParentAlpha"]=function(self) local f = __F(self) return f.isIgnoringParentAlpha end,
["IsIgnoringParentScale"]=function(self) local f = __F(self) return f.isIgnoringParentScale end,
["IsMouseClickEnabled"]=function(self) local f = __F(self) return f.mouseClickEnabled end,
["IsMouseEnabled"]=(function() return function(self)
  return __F(self).mouseClickEnabled and __F(self).mouseMotionEnabled
end
 end)(),
["IsMouseMotionEnabled"]=function(self) local f = __F(self) return f.mouseMotionEnabled end,
["IsMouseWheelEnabled"]=function(self) local f = __F(self) return f.mouseWheelEnabled end,
["IsProtected"]=(function() return function(self)
  -- TODO walk anchor hierarchy
  return __F(self).explicitlyProtected, __F(self).explicitlyProtected
end
 end)(),
["SetCollapsesLayout"]=function(self, a0) local f = __F(self) f.collapsesLayout = a0 end,
["SetIgnoreParentAlpha"]=function(self, a0) local f = __F(self) f.isIgnoringParentAlpha = a0 end,
["SetIgnoreParentScale"]=function(self, a0) local f = __F(self) f.isIgnoringParentScale = a0 end,
["SetMouseClickEnabled"]=function(self, a0) local f = __F(self) f.mouseClickEnabled = a0 end,
["SetMouseMotionEnabled"]=function(self, a0) local f = __F(self) f.mouseMotionEnabled = a0 end,
["DoesHyperlinkPropagateToParent"]=function(self) local f = __F(self) return f.hyperlinkPropagateToParent end,
["GetAttribute"]=(function() return function(self, arg1, arg2, ...)
  local attrs = __F(self).attributes
  if arg1 and not arg2 then
    return attrs[arg1]
  elseif not arg2 or select('#', ...) == 0 then
    local taint = _G.THETAINT and '\nLua Taint: ' .. _G.THETAINT or ''
    error('Arguments: ("name")' .. taint, 0)
  else
    arg1 = arg1 or ''
    local arg3 = (...) or ''
    local keys = {
      arg1 .. arg2 .. arg3,
      '*' .. arg2 .. arg3,
      arg1 .. arg2 .. '*',
      '*' .. arg2 .. '*',
      arg2,
    }
    for _, k in ipairs(keys) do
      if attrs[k] ~= nil then
        return attrs[k]
      end
    end
    return nil
  end
end
 end)(),
["GetChildren"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).children:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetDontSavePosition"]=function(self) local f = __F(self) return f.dontSavePosition end,
["GetEffectiveAlpha"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentAlpha then
    return __F(self).alpha
  else
    return __F(self).parent:GetEffectiveAlpha() * __F(self).alpha
  end
end
 end)(),
["GetFlattensRenderLayers"]=function(self) local f = __F(self) return f.flattensRenderLayers end,
["GetFrameLevel"]=function(self) local f = __F(self) return f.frameLevel end,
["GetFrameStrata"]=function(self) local f = __F(self) return f.frameStrata end,
["GetHitRectInsets"]=function(self) local f = __F(self) return f.hitLeft, f.hitRight, f.hitTop, f.hitBottom end,
["GetHyperlinksEnabled"]=function(self) local f = __F(self) return f.hyperlinksEnabled end,
["GetID"]=function(self) local f = __F(self) return f.id end,
["GetNumChildren"]=(function() return function(self)
  local n = 0
  for _ in __F(self).children:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetNumRegions"]=(function() return function(self)
  local n = 0
  for _ in __F(self).regions:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetPropagateKeyboardInput"]=function(self) local f = __F(self) return f.propagateKeyboardInput end,
["GetRegions"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).regions:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetResizeBounds"]=function(self) local f = __F(self) return f.minResizeWidth, f.minResizeHeight, f.maxResizeWidth, f.maxResizeHeight end,
["HasFixedFrameLevel"]=function(self) local f = __F(self) return f.hasFixedFrameLevel end,
["HasFixedFrameStrata"]=function(self) local f = __F(self) return f.hasFixedFrameStrata end,
["IsClampedToScreen"]=function(self) local f = __F(self) return f.isClampedToScreen end,
["IsMovable"]=function(self) local f = __F(self) return f.movable end,
["IsResizable"]=function(self) local f = __F(self) return f.resizable end,
["IsToplevel"]=function(self) local f = __F(self) return f.toplevel end,
["IsUserPlaced"]=function(self) local f = __F(self) return f.isUserPlaced end,
["SetAttributeNoHandler"]=(function() return function(self, name, value)
  __F(self).attributes[name] = value
end
 end)(),
["SetClampedToScreen"]=function(self, a0) local f = __F(self) f.isClampedToScreen = a0 end,
["SetDontSavePosition"]=function(self, a0) local f = __F(self) f.dontSavePosition = a0 end,
["SetFixedFrameLevel"]=function(self, a0) local f = __F(self) f.hasFixedFrameLevel = a0 end,
["SetFixedFrameStrata"]=function(self, a0) local f = __F(self) f.hasFixedFrameStrata = a0 end,
["SetFlattensRenderLayers"]=function(self, a0) local f = __F(self) f.flattensRenderLayers = a0 end,
["SetFrameLevel"]=(function() return function(self, level)
  __F(self).frameLevel = assert(tonumber(level), 'invalid level')
  for kid in __F(self).children:entries() do
    if not kid:HasFixedFrameLevel() then
      kid:SetFrameLevel(__F(self).frameLevel + 1)
    end
  end
end
 end)(),
["SetFrameStrata"]=function(self, a0) local f = __F(self) f.frameStrata = a0 end,
["SetHitRectInsets"]=function(self, a0, a1, a2, a3) local f = __F(self) f.hitLeft = a0 f.hitRight = a1 f.hitTop = a2 f.hitBottom = a3 end,
["SetHyperlinkPropagateToParent"]=function(self, a0) local f = __F(self) f.hyperlinkPropagateToParent = a0 end,
["SetHyperlinksEnabled"]=function(self, a0) local f = __F(self) f.hyperlinksEnabled = a0 end,
["SetID"]=function(self, a0) local f = __F(self) f.id = a0 end,
["SetMovable"]=function(self, a0) local f = __F(self) f.movable = a0 end,
["SetPropagateKeyboardInput"]=function(self, a0) local f = __F(self) f.propagateKeyboardInput = a0 end,
["SetResizable"]=function(self, a0) local f = __F(self) f.resizable = a0 end,
["SetResizeBounds"]=(function() return function(self, lw, lh, hw, hh)
  lw = assert(tonumber(lw))
  lh = assert(tonumber(lh))
  hw = tonumber(hw) or 0
  hh = tonumber(hh) or 0
  __F(self).minResizeWidth = lw
  __F(self).minResizeHeight = lh
  __F(self).maxResizeWidth = hw
  __F(self).maxResizeHeight = hh
end
 end)(),
["SetToplevel"]=function(self, a0) local f = __F(self) f.toplevel = a0 end,
["SetUserPlaced"]=function(self, a0) local f = __F(self) f.isUserPlaced = a0 end,
["GetMapID"]=function(self) local f = __F(self) return f.mapID end,
["SetMapID"]=function(self, a0) local f = __F(self) f.mapID = a0 end}
INIT["ScriptObject"] = {}
OT["ScriptObject"] = {}
INIT["ScriptObjectBase"] = {}
OT["ScriptObjectBase"] = {}
INIT["ScrollFrame"] = {["forbidden"]=false,["alpha"]=1,["scale"]=1,["shown"]=true,["collapsesLayout"]=false,["dirty"]=false,["explicitlyProtected"]=false,["height"]=0,["isIgnoringParentAlpha"]=false,["isIgnoringParentScale"]=false,["mouseClickEnabled"]=false,["mouseMotionEnabled"]=false,["mouseWheelEnabled"]=false,["valid"]=false,["width"]=0,["dontSavePosition"]=false,["flattensRenderLayers"]=false,["frameLevel"]=0,["frameStrata"]="MEDIUM",["hasFixedFrameLevel"]=false,["hasFixedFrameStrata"]=false,["hitBottom"]=0,["hitLeft"]=0,["hitRight"]=0,["hitTop"]=0,["hyperlinkPropagateToParent"]=false,["hyperlinksEnabled"]=false,["id"]=0,["isClampedToScreen"]=false,["isUserPlaced"]=false,["maxResizeHeight"]=0,["maxResizeWidth"]=0,["minResizeHeight"]=0,["minResizeWidth"]=0,["movable"]=false,["propagateKeyboardInput"]=false,["resizable"]=false,["toplevel"]=false,["horizontalScroll"]=0,["verticalScroll"]=0}
OT["ScrollFrame"] = {["GetAnimationGroups"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).animationGroups:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetAlpha"]=function(self) local f = __F(self) return f.alpha end,
["GetScale"]=function(self) local f = __F(self) return f.scale end,
["IsShown"]=function(self) local f = __F(self) return f.shown end,
["SetAlpha"]=(function() return function(self, alpha)
  __F(self).alpha = alpha < 0 and 0 or alpha > 1 and 1 or alpha
end
 end)(),
["SetScale"]=(function() return function(self, scale)
  if scale > 0 then
    __F(self).scale = scale
  end
end
 end)(),
["CollapsesLayout"]=function(self) local f = __F(self) return f.collapsesLayout end,
["EnableMouse"]=(function() return function(self, value)
  __F(self).mouseClickEnabled = not not value
  __F(self).mouseMotionEnabled = not not value
end
 end)(),
["EnableMouseWheel"]=function(self, a0) local f = __F(self) f.mouseWheelEnabled = a0 end,
["GetEffectiveScale"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentScale then
    return __F(self).scale
  else
    return __F(self).parent:GetEffectiveScale() * __F(self).scale
  end
end
 end)(),
["IsIgnoringParentAlpha"]=function(self) local f = __F(self) return f.isIgnoringParentAlpha end,
["IsIgnoringParentScale"]=function(self) local f = __F(self) return f.isIgnoringParentScale end,
["IsMouseClickEnabled"]=function(self) local f = __F(self) return f.mouseClickEnabled end,
["IsMouseEnabled"]=(function() return function(self)
  return __F(self).mouseClickEnabled and __F(self).mouseMotionEnabled
end
 end)(),
["IsMouseMotionEnabled"]=function(self) local f = __F(self) return f.mouseMotionEnabled end,
["IsMouseWheelEnabled"]=function(self) local f = __F(self) return f.mouseWheelEnabled end,
["IsProtected"]=(function() return function(self)
  -- TODO walk anchor hierarchy
  return __F(self).explicitlyProtected, __F(self).explicitlyProtected
end
 end)(),
["SetCollapsesLayout"]=function(self, a0) local f = __F(self) f.collapsesLayout = a0 end,
["SetIgnoreParentAlpha"]=function(self, a0) local f = __F(self) f.isIgnoringParentAlpha = a0 end,
["SetIgnoreParentScale"]=function(self, a0) local f = __F(self) f.isIgnoringParentScale = a0 end,
["SetMouseClickEnabled"]=function(self, a0) local f = __F(self) f.mouseClickEnabled = a0 end,
["SetMouseMotionEnabled"]=function(self, a0) local f = __F(self) f.mouseMotionEnabled = a0 end,
["DoesHyperlinkPropagateToParent"]=function(self) local f = __F(self) return f.hyperlinkPropagateToParent end,
["GetAttribute"]=(function() return function(self, arg1, arg2, ...)
  local attrs = __F(self).attributes
  if arg1 and not arg2 then
    return attrs[arg1]
  elseif not arg2 or select('#', ...) == 0 then
    local taint = _G.THETAINT and '\nLua Taint: ' .. _G.THETAINT or ''
    error('Arguments: ("name")' .. taint, 0)
  else
    arg1 = arg1 or ''
    local arg3 = (...) or ''
    local keys = {
      arg1 .. arg2 .. arg3,
      '*' .. arg2 .. arg3,
      arg1 .. arg2 .. '*',
      '*' .. arg2 .. '*',
      arg2,
    }
    for _, k in ipairs(keys) do
      if attrs[k] ~= nil then
        return attrs[k]
      end
    end
    return nil
  end
end
 end)(),
["GetChildren"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).children:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetDontSavePosition"]=function(self) local f = __F(self) return f.dontSavePosition end,
["GetEffectiveAlpha"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentAlpha then
    return __F(self).alpha
  else
    return __F(self).parent:GetEffectiveAlpha() * __F(self).alpha
  end
end
 end)(),
["GetFlattensRenderLayers"]=function(self) local f = __F(self) return f.flattensRenderLayers end,
["GetFrameLevel"]=function(self) local f = __F(self) return f.frameLevel end,
["GetFrameStrata"]=function(self) local f = __F(self) return f.frameStrata end,
["GetHitRectInsets"]=function(self) local f = __F(self) return f.hitLeft, f.hitRight, f.hitTop, f.hitBottom end,
["GetHyperlinksEnabled"]=function(self) local f = __F(self) return f.hyperlinksEnabled end,
["GetID"]=function(self) local f = __F(self) return f.id end,
["GetNumChildren"]=(function() return function(self)
  local n = 0
  for _ in __F(self).children:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetNumRegions"]=(function() return function(self)
  local n = 0
  for _ in __F(self).regions:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetPropagateKeyboardInput"]=function(self) local f = __F(self) return f.propagateKeyboardInput end,
["GetRegions"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).regions:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetResizeBounds"]=function(self) local f = __F(self) return f.minResizeWidth, f.minResizeHeight, f.maxResizeWidth, f.maxResizeHeight end,
["HasFixedFrameLevel"]=function(self) local f = __F(self) return f.hasFixedFrameLevel end,
["HasFixedFrameStrata"]=function(self) local f = __F(self) return f.hasFixedFrameStrata end,
["IsClampedToScreen"]=function(self) local f = __F(self) return f.isClampedToScreen end,
["IsMovable"]=function(self) local f = __F(self) return f.movable end,
["IsResizable"]=function(self) local f = __F(self) return f.resizable end,
["IsToplevel"]=function(self) local f = __F(self) return f.toplevel end,
["IsUserPlaced"]=function(self) local f = __F(self) return f.isUserPlaced end,
["SetAttributeNoHandler"]=(function() return function(self, name, value)
  __F(self).attributes[name] = value
end
 end)(),
["SetClampedToScreen"]=function(self, a0) local f = __F(self) f.isClampedToScreen = a0 end,
["SetDontSavePosition"]=function(self, a0) local f = __F(self) f.dontSavePosition = a0 end,
["SetFixedFrameLevel"]=function(self, a0) local f = __F(self) f.hasFixedFrameLevel = a0 end,
["SetFixedFrameStrata"]=function(self, a0) local f = __F(self) f.hasFixedFrameStrata = a0 end,
["SetFlattensRenderLayers"]=function(self, a0) local f = __F(self) f.flattensRenderLayers = a0 end,
["SetFrameLevel"]=(function() return function(self, level)
  __F(self).frameLevel = assert(tonumber(level), 'invalid level')
  for kid in __F(self).children:entries() do
    if not kid:HasFixedFrameLevel() then
      kid:SetFrameLevel(__F(self).frameLevel + 1)
    end
  end
end
 end)(),
["SetFrameStrata"]=function(self, a0) local f = __F(self) f.frameStrata = a0 end,
["SetHitRectInsets"]=function(self, a0, a1, a2, a3) local f = __F(self) f.hitLeft = a0 f.hitRight = a1 f.hitTop = a2 f.hitBottom = a3 end,
["SetHyperlinkPropagateToParent"]=function(self, a0) local f = __F(self) f.hyperlinkPropagateToParent = a0 end,
["SetHyperlinksEnabled"]=function(self, a0) local f = __F(self) f.hyperlinksEnabled = a0 end,
["SetID"]=function(self, a0) local f = __F(self) f.id = a0 end,
["SetMovable"]=function(self, a0) local f = __F(self) f.movable = a0 end,
["SetPropagateKeyboardInput"]=function(self, a0) local f = __F(self) f.propagateKeyboardInput = a0 end,
["SetResizable"]=function(self, a0) local f = __F(self) f.resizable = a0 end,
["SetResizeBounds"]=(function() return function(self, lw, lh, hw, hh)
  lw = assert(tonumber(lw))
  lh = assert(tonumber(lh))
  hw = tonumber(hw) or 0
  hh = tonumber(hh) or 0
  __F(self).minResizeWidth = lw
  __F(self).minResizeHeight = lh
  __F(self).maxResizeWidth = hw
  __F(self).maxResizeHeight = hh
end
 end)(),
["SetToplevel"]=function(self, a0) local f = __F(self) f.toplevel = a0 end,
["SetUserPlaced"]=function(self, a0) local f = __F(self) f.isUserPlaced = a0 end,
["GetHorizontalScroll"]=function(self) local f = __F(self) return f.horizontalScroll end,
["GetScrollChild"]=function(self) local f = __F(self) return f.scrollChild end,
["GetVerticalScroll"]=function(self) local f = __F(self) return f.verticalScroll end,
["SetHorizontalScroll"]=function(self, a0) local f = __F(self) f.horizontalScroll = a0 end,
["SetVerticalScroll"]=function(self, a0) local f = __F(self) f.verticalScroll = a0 end}
INIT["SimpleHTML"] = {["forbidden"]=false,["alpha"]=1,["scale"]=1,["shown"]=true,["collapsesLayout"]=false,["dirty"]=false,["explicitlyProtected"]=false,["height"]=0,["isIgnoringParentAlpha"]=false,["isIgnoringParentScale"]=false,["mouseClickEnabled"]=false,["mouseMotionEnabled"]=false,["mouseWheelEnabled"]=false,["valid"]=false,["width"]=0,["dontSavePosition"]=false,["flattensRenderLayers"]=false,["frameLevel"]=0,["frameStrata"]="MEDIUM",["hasFixedFrameLevel"]=false,["hasFixedFrameStrata"]=false,["hitBottom"]=0,["hitLeft"]=0,["hitRight"]=0,["hitTop"]=0,["hyperlinkPropagateToParent"]=false,["hyperlinksEnabled"]=false,["id"]=0,["isClampedToScreen"]=false,["isUserPlaced"]=false,["maxResizeHeight"]=0,["maxResizeWidth"]=0,["minResizeHeight"]=0,["minResizeWidth"]=0,["movable"]=false,["propagateKeyboardInput"]=false,["resizable"]=false,["toplevel"]=false,["hyperlinkFormat"]="|H%s|h%s|h"}
OT["SimpleHTML"] = {["GetAnimationGroups"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).animationGroups:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetAlpha"]=function(self) local f = __F(self) return f.alpha end,
["GetScale"]=function(self) local f = __F(self) return f.scale end,
["IsShown"]=function(self) local f = __F(self) return f.shown end,
["SetAlpha"]=(function() return function(self, alpha)
  __F(self).alpha = alpha < 0 and 0 or alpha > 1 and 1 or alpha
end
 end)(),
["SetScale"]=(function() return function(self, scale)
  if scale > 0 then
    __F(self).scale = scale
  end
end
 end)(),
["CollapsesLayout"]=function(self) local f = __F(self) return f.collapsesLayout end,
["EnableMouse"]=(function() return function(self, value)
  __F(self).mouseClickEnabled = not not value
  __F(self).mouseMotionEnabled = not not value
end
 end)(),
["EnableMouseWheel"]=function(self, a0) local f = __F(self) f.mouseWheelEnabled = a0 end,
["GetEffectiveScale"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentScale then
    return __F(self).scale
  else
    return __F(self).parent:GetEffectiveScale() * __F(self).scale
  end
end
 end)(),
["IsIgnoringParentAlpha"]=function(self) local f = __F(self) return f.isIgnoringParentAlpha end,
["IsIgnoringParentScale"]=function(self) local f = __F(self) return f.isIgnoringParentScale end,
["IsMouseClickEnabled"]=function(self) local f = __F(self) return f.mouseClickEnabled end,
["IsMouseEnabled"]=(function() return function(self)
  return __F(self).mouseClickEnabled and __F(self).mouseMotionEnabled
end
 end)(),
["IsMouseMotionEnabled"]=function(self) local f = __F(self) return f.mouseMotionEnabled end,
["IsMouseWheelEnabled"]=function(self) local f = __F(self) return f.mouseWheelEnabled end,
["IsProtected"]=(function() return function(self)
  -- TODO walk anchor hierarchy
  return __F(self).explicitlyProtected, __F(self).explicitlyProtected
end
 end)(),
["SetCollapsesLayout"]=function(self, a0) local f = __F(self) f.collapsesLayout = a0 end,
["SetIgnoreParentAlpha"]=function(self, a0) local f = __F(self) f.isIgnoringParentAlpha = a0 end,
["SetIgnoreParentScale"]=function(self, a0) local f = __F(self) f.isIgnoringParentScale = a0 end,
["SetMouseClickEnabled"]=function(self, a0) local f = __F(self) f.mouseClickEnabled = a0 end,
["SetMouseMotionEnabled"]=function(self, a0) local f = __F(self) f.mouseMotionEnabled = a0 end,
["DoesHyperlinkPropagateToParent"]=function(self) local f = __F(self) return f.hyperlinkPropagateToParent end,
["GetAttribute"]=(function() return function(self, arg1, arg2, ...)
  local attrs = __F(self).attributes
  if arg1 and not arg2 then
    return attrs[arg1]
  elseif not arg2 or select('#', ...) == 0 then
    local taint = _G.THETAINT and '\nLua Taint: ' .. _G.THETAINT or ''
    error('Arguments: ("name")' .. taint, 0)
  else
    arg1 = arg1 or ''
    local arg3 = (...) or ''
    local keys = {
      arg1 .. arg2 .. arg3,
      '*' .. arg2 .. arg3,
      arg1 .. arg2 .. '*',
      '*' .. arg2 .. '*',
      arg2,
    }
    for _, k in ipairs(keys) do
      if attrs[k] ~= nil then
        return attrs[k]
      end
    end
    return nil
  end
end
 end)(),
["GetChildren"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).children:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetDontSavePosition"]=function(self) local f = __F(self) return f.dontSavePosition end,
["GetEffectiveAlpha"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentAlpha then
    return __F(self).alpha
  else
    return __F(self).parent:GetEffectiveAlpha() * __F(self).alpha
  end
end
 end)(),
["GetFlattensRenderLayers"]=function(self) local f = __F(self) return f.flattensRenderLayers end,
["GetFrameLevel"]=function(self) local f = __F(self) return f.frameLevel end,
["GetFrameStrata"]=function(self) local f = __F(self) return f.frameStrata end,
["GetHitRectInsets"]=function(self) local f = __F(self) return f.hitLeft, f.hitRight, f.hitTop, f.hitBottom end,
["GetHyperlinksEnabled"]=function(self) local f = __F(self) return f.hyperlinksEnabled end,
["GetID"]=function(self) local f = __F(self) return f.id end,
["GetNumChildren"]=(function() return function(self)
  local n = 0
  for _ in __F(self).children:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetNumRegions"]=(function() return function(self)
  local n = 0
  for _ in __F(self).regions:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetPropagateKeyboardInput"]=function(self) local f = __F(self) return f.propagateKeyboardInput end,
["GetRegions"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).regions:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetResizeBounds"]=function(self) local f = __F(self) return f.minResizeWidth, f.minResizeHeight, f.maxResizeWidth, f.maxResizeHeight end,
["HasFixedFrameLevel"]=function(self) local f = __F(self) return f.hasFixedFrameLevel end,
["HasFixedFrameStrata"]=function(self) local f = __F(self) return f.hasFixedFrameStrata end,
["IsClampedToScreen"]=function(self) local f = __F(self) return f.isClampedToScreen end,
["IsMovable"]=function(self) local f = __F(self) return f.movable end,
["IsResizable"]=function(self) local f = __F(self) return f.resizable end,
["IsToplevel"]=function(self) local f = __F(self) return f.toplevel end,
["IsUserPlaced"]=function(self) local f = __F(self) return f.isUserPlaced end,
["SetAttributeNoHandler"]=(function() return function(self, name, value)
  __F(self).attributes[name] = value
end
 end)(),
["SetClampedToScreen"]=function(self, a0) local f = __F(self) f.isClampedToScreen = a0 end,
["SetDontSavePosition"]=function(self, a0) local f = __F(self) f.dontSavePosition = a0 end,
["SetFixedFrameLevel"]=function(self, a0) local f = __F(self) f.hasFixedFrameLevel = a0 end,
["SetFixedFrameStrata"]=function(self, a0) local f = __F(self) f.hasFixedFrameStrata = a0 end,
["SetFlattensRenderLayers"]=function(self, a0) local f = __F(self) f.flattensRenderLayers = a0 end,
["SetFrameLevel"]=(function() return function(self, level)
  __F(self).frameLevel = assert(tonumber(level), 'invalid level')
  for kid in __F(self).children:entries() do
    if not kid:HasFixedFrameLevel() then
      kid:SetFrameLevel(__F(self).frameLevel + 1)
    end
  end
end
 end)(),
["SetFrameStrata"]=function(self, a0) local f = __F(self) f.frameStrata = a0 end,
["SetHitRectInsets"]=function(self, a0, a1, a2, a3) local f = __F(self) f.hitLeft = a0 f.hitRight = a1 f.hitTop = a2 f.hitBottom = a3 end,
["SetHyperlinkPropagateToParent"]=function(self, a0) local f = __F(self) f.hyperlinkPropagateToParent = a0 end,
["SetHyperlinksEnabled"]=function(self, a0) local f = __F(self) f.hyperlinksEnabled = a0 end,
["SetID"]=function(self, a0) local f = __F(self) f.id = a0 end,
["SetMovable"]=function(self, a0) local f = __F(self) f.movable = a0 end,
["SetPropagateKeyboardInput"]=function(self, a0) local f = __F(self) f.propagateKeyboardInput = a0 end,
["SetResizable"]=function(self, a0) local f = __F(self) f.resizable = a0 end,
["SetResizeBounds"]=(function() return function(self, lw, lh, hw, hh)
  lw = assert(tonumber(lw))
  lh = assert(tonumber(lh))
  hw = tonumber(hw) or 0
  hh = tonumber(hh) or 0
  __F(self).minResizeWidth = lw
  __F(self).minResizeHeight = lh
  __F(self).maxResizeWidth = hw
  __F(self).maxResizeHeight = hh
end
 end)(),
["SetToplevel"]=function(self, a0) local f = __F(self) f.toplevel = a0 end,
["SetUserPlaced"]=function(self, a0) local f = __F(self) f.isUserPlaced = a0 end,
["GetHyperlinkFormat"]=function(self) local f = __F(self) return f.hyperlinkFormat end,
["SetHyperlinkFormat"]=function(self, a0) local f = __F(self) f.hyperlinkFormat = a0 end}
INIT["Slider"] = {["forbidden"]=false,["alpha"]=1,["scale"]=1,["shown"]=true,["collapsesLayout"]=false,["dirty"]=false,["explicitlyProtected"]=false,["height"]=0,["isIgnoringParentAlpha"]=false,["isIgnoringParentScale"]=false,["mouseClickEnabled"]=false,["mouseMotionEnabled"]=false,["mouseWheelEnabled"]=false,["valid"]=false,["width"]=0,["dontSavePosition"]=false,["flattensRenderLayers"]=false,["frameLevel"]=0,["frameStrata"]="MEDIUM",["hasFixedFrameLevel"]=false,["hasFixedFrameStrata"]=false,["hitBottom"]=0,["hitLeft"]=0,["hitRight"]=0,["hitTop"]=0,["hyperlinkPropagateToParent"]=false,["hyperlinksEnabled"]=false,["id"]=0,["isClampedToScreen"]=false,["isUserPlaced"]=false,["maxResizeHeight"]=0,["maxResizeWidth"]=0,["minResizeHeight"]=0,["minResizeWidth"]=0,["movable"]=false,["propagateKeyboardInput"]=false,["resizable"]=false,["toplevel"]=false,["enabled"]=true,["max"]=0,["min"]=0,["obeyStepOnDrag"]=false,["orientation"]="VERTICAL",["stepsPerPage"]=0,["value"]=0,["valueStep"]=0.001}
OT["Slider"] = {["GetAnimationGroups"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).animationGroups:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetAlpha"]=function(self) local f = __F(self) return f.alpha end,
["GetScale"]=function(self) local f = __F(self) return f.scale end,
["IsShown"]=function(self) local f = __F(self) return f.shown end,
["SetAlpha"]=(function() return function(self, alpha)
  __F(self).alpha = alpha < 0 and 0 or alpha > 1 and 1 or alpha
end
 end)(),
["SetScale"]=(function() return function(self, scale)
  if scale > 0 then
    __F(self).scale = scale
  end
end
 end)(),
["CollapsesLayout"]=function(self) local f = __F(self) return f.collapsesLayout end,
["EnableMouse"]=(function() return function(self, value)
  __F(self).mouseClickEnabled = not not value
  __F(self).mouseMotionEnabled = not not value
end
 end)(),
["EnableMouseWheel"]=function(self, a0) local f = __F(self) f.mouseWheelEnabled = a0 end,
["GetEffectiveScale"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentScale then
    return __F(self).scale
  else
    return __F(self).parent:GetEffectiveScale() * __F(self).scale
  end
end
 end)(),
["IsIgnoringParentAlpha"]=function(self) local f = __F(self) return f.isIgnoringParentAlpha end,
["IsIgnoringParentScale"]=function(self) local f = __F(self) return f.isIgnoringParentScale end,
["IsMouseClickEnabled"]=function(self) local f = __F(self) return f.mouseClickEnabled end,
["IsMouseEnabled"]=(function() return function(self)
  return __F(self).mouseClickEnabled and __F(self).mouseMotionEnabled
end
 end)(),
["IsMouseMotionEnabled"]=function(self) local f = __F(self) return f.mouseMotionEnabled end,
["IsMouseWheelEnabled"]=function(self) local f = __F(self) return f.mouseWheelEnabled end,
["IsProtected"]=(function() return function(self)
  -- TODO walk anchor hierarchy
  return __F(self).explicitlyProtected, __F(self).explicitlyProtected
end
 end)(),
["SetCollapsesLayout"]=function(self, a0) local f = __F(self) f.collapsesLayout = a0 end,
["SetIgnoreParentAlpha"]=function(self, a0) local f = __F(self) f.isIgnoringParentAlpha = a0 end,
["SetIgnoreParentScale"]=function(self, a0) local f = __F(self) f.isIgnoringParentScale = a0 end,
["SetMouseClickEnabled"]=function(self, a0) local f = __F(self) f.mouseClickEnabled = a0 end,
["SetMouseMotionEnabled"]=function(self, a0) local f = __F(self) f.mouseMotionEnabled = a0 end,
["DoesHyperlinkPropagateToParent"]=function(self) local f = __F(self) return f.hyperlinkPropagateToParent end,
["GetAttribute"]=(function() return function(self, arg1, arg2, ...)
  local attrs = __F(self).attributes
  if arg1 and not arg2 then
    return attrs[arg1]
  elseif not arg2 or select('#', ...) == 0 then
    local taint = _G.THETAINT and '\nLua Taint: ' .. _G.THETAINT or ''
    error('Arguments: ("name")' .. taint, 0)
  else
    arg1 = arg1 or ''
    local arg3 = (...) or ''
    local keys = {
      arg1 .. arg2 .. arg3,
      '*' .. arg2 .. arg3,
      arg1 .. arg2 .. '*',
      '*' .. arg2 .. '*',
      arg2,
    }
    for _, k in ipairs(keys) do
      if attrs[k] ~= nil then
        return attrs[k]
      end
    end
    return nil
  end
end
 end)(),
["GetChildren"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).children:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetDontSavePosition"]=function(self) local f = __F(self) return f.dontSavePosition end,
["GetEffectiveAlpha"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentAlpha then
    return __F(self).alpha
  else
    return __F(self).parent:GetEffectiveAlpha() * __F(self).alpha
  end
end
 end)(),
["GetFlattensRenderLayers"]=function(self) local f = __F(self) return f.flattensRenderLayers end,
["GetFrameLevel"]=function(self) local f = __F(self) return f.frameLevel end,
["GetFrameStrata"]=function(self) local f = __F(self) return f.frameStrata end,
["GetHitRectInsets"]=function(self) local f = __F(self) return f.hitLeft, f.hitRight, f.hitTop, f.hitBottom end,
["GetHyperlinksEnabled"]=function(self) local f = __F(self) return f.hyperlinksEnabled end,
["GetID"]=function(self) local f = __F(self) return f.id end,
["GetNumChildren"]=(function() return function(self)
  local n = 0
  for _ in __F(self).children:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetNumRegions"]=(function() return function(self)
  local n = 0
  for _ in __F(self).regions:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetPropagateKeyboardInput"]=function(self) local f = __F(self) return f.propagateKeyboardInput end,
["GetRegions"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).regions:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetResizeBounds"]=function(self) local f = __F(self) return f.minResizeWidth, f.minResizeHeight, f.maxResizeWidth, f.maxResizeHeight end,
["HasFixedFrameLevel"]=function(self) local f = __F(self) return f.hasFixedFrameLevel end,
["HasFixedFrameStrata"]=function(self) local f = __F(self) return f.hasFixedFrameStrata end,
["IsClampedToScreen"]=function(self) local f = __F(self) return f.isClampedToScreen end,
["IsMovable"]=function(self) local f = __F(self) return f.movable end,
["IsResizable"]=function(self) local f = __F(self) return f.resizable end,
["IsToplevel"]=function(self) local f = __F(self) return f.toplevel end,
["IsUserPlaced"]=function(self) local f = __F(self) return f.isUserPlaced end,
["SetAttributeNoHandler"]=(function() return function(self, name, value)
  __F(self).attributes[name] = value
end
 end)(),
["SetClampedToScreen"]=function(self, a0) local f = __F(self) f.isClampedToScreen = a0 end,
["SetDontSavePosition"]=function(self, a0) local f = __F(self) f.dontSavePosition = a0 end,
["SetFixedFrameLevel"]=function(self, a0) local f = __F(self) f.hasFixedFrameLevel = a0 end,
["SetFixedFrameStrata"]=function(self, a0) local f = __F(self) f.hasFixedFrameStrata = a0 end,
["SetFlattensRenderLayers"]=function(self, a0) local f = __F(self) f.flattensRenderLayers = a0 end,
["SetFrameLevel"]=(function() return function(self, level)
  __F(self).frameLevel = assert(tonumber(level), 'invalid level')
  for kid in __F(self).children:entries() do
    if not kid:HasFixedFrameLevel() then
      kid:SetFrameLevel(__F(self).frameLevel + 1)
    end
  end
end
 end)(),
["SetFrameStrata"]=function(self, a0) local f = __F(self) f.frameStrata = a0 end,
["SetHitRectInsets"]=function(self, a0, a1, a2, a3) local f = __F(self) f.hitLeft = a0 f.hitRight = a1 f.hitTop = a2 f.hitBottom = a3 end,
["SetHyperlinkPropagateToParent"]=function(self, a0) local f = __F(self) f.hyperlinkPropagateToParent = a0 end,
["SetHyperlinksEnabled"]=function(self, a0) local f = __F(self) f.hyperlinksEnabled = a0 end,
["SetID"]=function(self, a0) local f = __F(self) f.id = a0 end,
["SetMovable"]=function(self, a0) local f = __F(self) f.movable = a0 end,
["SetPropagateKeyboardInput"]=function(self, a0) local f = __F(self) f.propagateKeyboardInput = a0 end,
["SetResizable"]=function(self, a0) local f = __F(self) f.resizable = a0 end,
["SetResizeBounds"]=(function() return function(self, lw, lh, hw, hh)
  lw = assert(tonumber(lw))
  lh = assert(tonumber(lh))
  hw = tonumber(hw) or 0
  hh = tonumber(hh) or 0
  __F(self).minResizeWidth = lw
  __F(self).minResizeHeight = lh
  __F(self).maxResizeWidth = hw
  __F(self).maxResizeHeight = hh
end
 end)(),
["SetToplevel"]=function(self, a0) local f = __F(self) f.toplevel = a0 end,
["SetUserPlaced"]=function(self, a0) local f = __F(self) f.isUserPlaced = a0 end,
["Disable"]=(function() return function(self)
  __F(self).enabled = false
end
 end)(),
["Enable"]=(function() return function(self)
  __F(self).enabled = true
end
 end)(),
["GetMinMaxValues"]=function(self) local f = __F(self) return f.min, f.max end,
["GetObeyStepOnDrag"]=function(self) local f = __F(self) return f.obeyStepOnDrag end,
["GetOrientation"]=function(self) local f = __F(self) return f.orientation end,
["GetStepsPerPage"]=function(self) local f = __F(self) return f.stepsPerPage end,
["GetThumbTexture"]=function(self) local f = __F(self) return f.thumbTexture end,
["GetValue"]=function(self) local f = __F(self) return f.value end,
["GetValueStep"]=function(self) local f = __F(self) return f.valueStep end,
["SetMinMaxValues"]=function(self, a0, a1) local f = __F(self) f.min = a0 f.max = a1 end,
["SetObeyStepOnDrag"]=function(self, a0) local f = __F(self) f.obeyStepOnDrag = a0 end,
["SetOrientation"]=function(self, a0) local f = __F(self) f.orientation = a0 end,
["SetStepsPerPage"]=function(self, a0) local f = __F(self) f.stepsPerPage = a0 end,
["SetThumbTexture"]=function(self, tex, ...) local f = __F(self) local t if type(tex) == "table" then t = tex elseif tex ~= nil then t = f.thumbTexture or (self.CreateTexture and self:CreateTexture()) if t and t.SetTexture then t:SetTexture(tex) end end f.thumbTexture = t end,
["SetValueStep"]=function(self, a0) local f = __F(self) f.valueStep = a0 end}
INIT["StatusBar"] = {["forbidden"]=false,["alpha"]=1,["scale"]=1,["shown"]=true,["collapsesLayout"]=false,["dirty"]=false,["explicitlyProtected"]=false,["height"]=0,["isIgnoringParentAlpha"]=false,["isIgnoringParentScale"]=false,["mouseClickEnabled"]=false,["mouseMotionEnabled"]=false,["mouseWheelEnabled"]=false,["valid"]=false,["width"]=0,["dontSavePosition"]=false,["flattensRenderLayers"]=false,["frameLevel"]=0,["frameStrata"]="MEDIUM",["hasFixedFrameLevel"]=false,["hasFixedFrameStrata"]=false,["hitBottom"]=0,["hitLeft"]=0,["hitRight"]=0,["hitTop"]=0,["hyperlinkPropagateToParent"]=false,["hyperlinksEnabled"]=false,["id"]=0,["isClampedToScreen"]=false,["isUserPlaced"]=false,["maxResizeHeight"]=0,["maxResizeWidth"]=0,["minResizeHeight"]=0,["minResizeWidth"]=0,["movable"]=false,["propagateKeyboardInput"]=false,["resizable"]=false,["toplevel"]=false,["fillStyle"]=0,["max"]=0,["min"]=0,["orientation"]="HORIZONTAL",["reverseFill"]=false,["rotatesTexture"]=false,["statusBarDesaturation"]=0,["value"]=0}
OT["StatusBar"] = {["GetAnimationGroups"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).animationGroups:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetAlpha"]=function(self) local f = __F(self) return f.alpha end,
["GetScale"]=function(self) local f = __F(self) return f.scale end,
["IsShown"]=function(self) local f = __F(self) return f.shown end,
["SetAlpha"]=(function() return function(self, alpha)
  __F(self).alpha = alpha < 0 and 0 or alpha > 1 and 1 or alpha
end
 end)(),
["SetScale"]=(function() return function(self, scale)
  if scale > 0 then
    __F(self).scale = scale
  end
end
 end)(),
["CollapsesLayout"]=function(self) local f = __F(self) return f.collapsesLayout end,
["EnableMouse"]=(function() return function(self, value)
  __F(self).mouseClickEnabled = not not value
  __F(self).mouseMotionEnabled = not not value
end
 end)(),
["EnableMouseWheel"]=function(self, a0) local f = __F(self) f.mouseWheelEnabled = a0 end,
["GetEffectiveScale"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentScale then
    return __F(self).scale
  else
    return __F(self).parent:GetEffectiveScale() * __F(self).scale
  end
end
 end)(),
["IsIgnoringParentAlpha"]=function(self) local f = __F(self) return f.isIgnoringParentAlpha end,
["IsIgnoringParentScale"]=function(self) local f = __F(self) return f.isIgnoringParentScale end,
["IsMouseClickEnabled"]=function(self) local f = __F(self) return f.mouseClickEnabled end,
["IsMouseEnabled"]=(function() return function(self)
  return __F(self).mouseClickEnabled and __F(self).mouseMotionEnabled
end
 end)(),
["IsMouseMotionEnabled"]=function(self) local f = __F(self) return f.mouseMotionEnabled end,
["IsMouseWheelEnabled"]=function(self) local f = __F(self) return f.mouseWheelEnabled end,
["IsProtected"]=(function() return function(self)
  -- TODO walk anchor hierarchy
  return __F(self).explicitlyProtected, __F(self).explicitlyProtected
end
 end)(),
["SetCollapsesLayout"]=function(self, a0) local f = __F(self) f.collapsesLayout = a0 end,
["SetIgnoreParentAlpha"]=function(self, a0) local f = __F(self) f.isIgnoringParentAlpha = a0 end,
["SetIgnoreParentScale"]=function(self, a0) local f = __F(self) f.isIgnoringParentScale = a0 end,
["SetMouseClickEnabled"]=function(self, a0) local f = __F(self) f.mouseClickEnabled = a0 end,
["SetMouseMotionEnabled"]=function(self, a0) local f = __F(self) f.mouseMotionEnabled = a0 end,
["DoesHyperlinkPropagateToParent"]=function(self) local f = __F(self) return f.hyperlinkPropagateToParent end,
["GetAttribute"]=(function() return function(self, arg1, arg2, ...)
  local attrs = __F(self).attributes
  if arg1 and not arg2 then
    return attrs[arg1]
  elseif not arg2 or select('#', ...) == 0 then
    local taint = _G.THETAINT and '\nLua Taint: ' .. _G.THETAINT or ''
    error('Arguments: ("name")' .. taint, 0)
  else
    arg1 = arg1 or ''
    local arg3 = (...) or ''
    local keys = {
      arg1 .. arg2 .. arg3,
      '*' .. arg2 .. arg3,
      arg1 .. arg2 .. '*',
      '*' .. arg2 .. '*',
      arg2,
    }
    for _, k in ipairs(keys) do
      if attrs[k] ~= nil then
        return attrs[k]
      end
    end
    return nil
  end
end
 end)(),
["GetChildren"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).children:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetDontSavePosition"]=function(self) local f = __F(self) return f.dontSavePosition end,
["GetEffectiveAlpha"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentAlpha then
    return __F(self).alpha
  else
    return __F(self).parent:GetEffectiveAlpha() * __F(self).alpha
  end
end
 end)(),
["GetFlattensRenderLayers"]=function(self) local f = __F(self) return f.flattensRenderLayers end,
["GetFrameLevel"]=function(self) local f = __F(self) return f.frameLevel end,
["GetFrameStrata"]=function(self) local f = __F(self) return f.frameStrata end,
["GetHitRectInsets"]=function(self) local f = __F(self) return f.hitLeft, f.hitRight, f.hitTop, f.hitBottom end,
["GetHyperlinksEnabled"]=function(self) local f = __F(self) return f.hyperlinksEnabled end,
["GetID"]=function(self) local f = __F(self) return f.id end,
["GetNumChildren"]=(function() return function(self)
  local n = 0
  for _ in __F(self).children:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetNumRegions"]=(function() return function(self)
  local n = 0
  for _ in __F(self).regions:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetPropagateKeyboardInput"]=function(self) local f = __F(self) return f.propagateKeyboardInput end,
["GetRegions"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).regions:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetResizeBounds"]=function(self) local f = __F(self) return f.minResizeWidth, f.minResizeHeight, f.maxResizeWidth, f.maxResizeHeight end,
["HasFixedFrameLevel"]=function(self) local f = __F(self) return f.hasFixedFrameLevel end,
["HasFixedFrameStrata"]=function(self) local f = __F(self) return f.hasFixedFrameStrata end,
["IsClampedToScreen"]=function(self) local f = __F(self) return f.isClampedToScreen end,
["IsMovable"]=function(self) local f = __F(self) return f.movable end,
["IsResizable"]=function(self) local f = __F(self) return f.resizable end,
["IsToplevel"]=function(self) local f = __F(self) return f.toplevel end,
["IsUserPlaced"]=function(self) local f = __F(self) return f.isUserPlaced end,
["SetAttributeNoHandler"]=(function() return function(self, name, value)
  __F(self).attributes[name] = value
end
 end)(),
["SetClampedToScreen"]=function(self, a0) local f = __F(self) f.isClampedToScreen = a0 end,
["SetDontSavePosition"]=function(self, a0) local f = __F(self) f.dontSavePosition = a0 end,
["SetFixedFrameLevel"]=function(self, a0) local f = __F(self) f.hasFixedFrameLevel = a0 end,
["SetFixedFrameStrata"]=function(self, a0) local f = __F(self) f.hasFixedFrameStrata = a0 end,
["SetFlattensRenderLayers"]=function(self, a0) local f = __F(self) f.flattensRenderLayers = a0 end,
["SetFrameLevel"]=(function() return function(self, level)
  __F(self).frameLevel = assert(tonumber(level), 'invalid level')
  for kid in __F(self).children:entries() do
    if not kid:HasFixedFrameLevel() then
      kid:SetFrameLevel(__F(self).frameLevel + 1)
    end
  end
end
 end)(),
["SetFrameStrata"]=function(self, a0) local f = __F(self) f.frameStrata = a0 end,
["SetHitRectInsets"]=function(self, a0, a1, a2, a3) local f = __F(self) f.hitLeft = a0 f.hitRight = a1 f.hitTop = a2 f.hitBottom = a3 end,
["SetHyperlinkPropagateToParent"]=function(self, a0) local f = __F(self) f.hyperlinkPropagateToParent = a0 end,
["SetHyperlinksEnabled"]=function(self, a0) local f = __F(self) f.hyperlinksEnabled = a0 end,
["SetID"]=function(self, a0) local f = __F(self) f.id = a0 end,
["SetMovable"]=function(self, a0) local f = __F(self) f.movable = a0 end,
["SetPropagateKeyboardInput"]=function(self, a0) local f = __F(self) f.propagateKeyboardInput = a0 end,
["SetResizable"]=function(self, a0) local f = __F(self) f.resizable = a0 end,
["SetResizeBounds"]=(function() return function(self, lw, lh, hw, hh)
  lw = assert(tonumber(lw))
  lh = assert(tonumber(lh))
  hw = tonumber(hw) or 0
  hh = tonumber(hh) or 0
  __F(self).minResizeWidth = lw
  __F(self).minResizeHeight = lh
  __F(self).maxResizeWidth = hw
  __F(self).maxResizeHeight = hh
end
 end)(),
["SetToplevel"]=function(self, a0) local f = __F(self) f.toplevel = a0 end,
["SetUserPlaced"]=function(self, a0) local f = __F(self) f.isUserPlaced = a0 end,
["GetFillStyle"]=function(self) local f = __F(self) return f.fillStyle end,
["GetMinMaxValues"]=function(self) local f = __F(self) return f.min, f.max end,
["GetOrientation"]=function(self) local f = __F(self) return f.orientation end,
["GetReverseFill"]=function(self) local f = __F(self) return f.reverseFill end,
["GetRotatesTexture"]=function(self) local f = __F(self) return f.rotatesTexture end,
["GetStatusBarDesaturation"]=function(self) local f = __F(self) return f.statusBarDesaturation end,
["GetStatusBarTexture"]=function(self) local f = __F(self) return f.statusBarTexture end,
["GetValue"]=function(self) local f = __F(self) return f.value end,
["SetFillStyle"]=function(self, a0) local f = __F(self) f.fillStyle = a0 end,
["SetOrientation"]=function(self, a0) local f = __F(self) f.orientation = a0 end,
["SetReverseFill"]=function(self, a0) local f = __F(self) f.reverseFill = a0 end,
["SetRotatesTexture"]=function(self, a0) local f = __F(self) f.rotatesTexture = a0 end,
["SetStatusBarDesaturation"]=function(self, a0) local f = __F(self) f.statusBarDesaturation = a0 end,
["SetStatusBarTexture"]=function(self, tex, ...) local f = __F(self) local t if type(tex) == "table" then t = tex elseif tex ~= nil then t = f.statusBarTexture or (self.CreateTexture and self:CreateTexture()) if t and t.SetTexture then t:SetTexture(tex) end end f.statusBarTexture = t end}
INIT["TabardModel"] = {["forbidden"]=false,["alpha"]=1,["scale"]=1,["shown"]=true,["collapsesLayout"]=false,["dirty"]=false,["explicitlyProtected"]=false,["height"]=0,["isIgnoringParentAlpha"]=false,["isIgnoringParentScale"]=false,["mouseClickEnabled"]=false,["mouseMotionEnabled"]=false,["mouseWheelEnabled"]=false,["valid"]=false,["width"]=0,["dontSavePosition"]=false,["flattensRenderLayers"]=false,["frameLevel"]=0,["frameStrata"]="MEDIUM",["hasFixedFrameLevel"]=false,["hasFixedFrameStrata"]=false,["hitBottom"]=0,["hitLeft"]=0,["hitRight"]=0,["hitTop"]=0,["hyperlinkPropagateToParent"]=false,["hyperlinksEnabled"]=false,["id"]=0,["isClampedToScreen"]=false,["isUserPlaced"]=false,["maxResizeHeight"]=0,["maxResizeWidth"]=0,["minResizeHeight"]=0,["minResizeWidth"]=0,["movable"]=false,["propagateKeyboardInput"]=false,["resizable"]=false,["toplevel"]=false,["cameraDistance"]=0,["cameraFacing"]=0,["cameraRoll"]=0,["desaturation"]=0,["facing"]=0,["fogFar"]=1,["fogNear"]=0,["modelAlpha"]=1,["modelScale"]=1,["paused"]=false,["pitch"]=0,["roll"]=0,["shadowEffect"]=0,["doBlend"]=true,["keepModelOnHide"]=false}
OT["TabardModel"] = {["GetAnimationGroups"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).animationGroups:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetAlpha"]=function(self) local f = __F(self) return f.alpha end,
["GetScale"]=function(self) local f = __F(self) return f.scale end,
["IsShown"]=function(self) local f = __F(self) return f.shown end,
["SetAlpha"]=(function() return function(self, alpha)
  __F(self).alpha = alpha < 0 and 0 or alpha > 1 and 1 or alpha
end
 end)(),
["SetScale"]=(function() return function(self, scale)
  if scale > 0 then
    __F(self).scale = scale
  end
end
 end)(),
["CollapsesLayout"]=function(self) local f = __F(self) return f.collapsesLayout end,
["EnableMouse"]=(function() return function(self, value)
  __F(self).mouseClickEnabled = not not value
  __F(self).mouseMotionEnabled = not not value
end
 end)(),
["EnableMouseWheel"]=function(self, a0) local f = __F(self) f.mouseWheelEnabled = a0 end,
["GetEffectiveScale"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentScale then
    return __F(self).scale
  else
    return __F(self).parent:GetEffectiveScale() * __F(self).scale
  end
end
 end)(),
["IsIgnoringParentAlpha"]=function(self) local f = __F(self) return f.isIgnoringParentAlpha end,
["IsIgnoringParentScale"]=function(self) local f = __F(self) return f.isIgnoringParentScale end,
["IsMouseClickEnabled"]=function(self) local f = __F(self) return f.mouseClickEnabled end,
["IsMouseEnabled"]=(function() return function(self)
  return __F(self).mouseClickEnabled and __F(self).mouseMotionEnabled
end
 end)(),
["IsMouseMotionEnabled"]=function(self) local f = __F(self) return f.mouseMotionEnabled end,
["IsMouseWheelEnabled"]=function(self) local f = __F(self) return f.mouseWheelEnabled end,
["IsProtected"]=(function() return function(self)
  -- TODO walk anchor hierarchy
  return __F(self).explicitlyProtected, __F(self).explicitlyProtected
end
 end)(),
["SetCollapsesLayout"]=function(self, a0) local f = __F(self) f.collapsesLayout = a0 end,
["SetIgnoreParentAlpha"]=function(self, a0) local f = __F(self) f.isIgnoringParentAlpha = a0 end,
["SetIgnoreParentScale"]=function(self, a0) local f = __F(self) f.isIgnoringParentScale = a0 end,
["SetMouseClickEnabled"]=function(self, a0) local f = __F(self) f.mouseClickEnabled = a0 end,
["SetMouseMotionEnabled"]=function(self, a0) local f = __F(self) f.mouseMotionEnabled = a0 end,
["DoesHyperlinkPropagateToParent"]=function(self) local f = __F(self) return f.hyperlinkPropagateToParent end,
["GetAttribute"]=(function() return function(self, arg1, arg2, ...)
  local attrs = __F(self).attributes
  if arg1 and not arg2 then
    return attrs[arg1]
  elseif not arg2 or select('#', ...) == 0 then
    local taint = _G.THETAINT and '\nLua Taint: ' .. _G.THETAINT or ''
    error('Arguments: ("name")' .. taint, 0)
  else
    arg1 = arg1 or ''
    local arg3 = (...) or ''
    local keys = {
      arg1 .. arg2 .. arg3,
      '*' .. arg2 .. arg3,
      arg1 .. arg2 .. '*',
      '*' .. arg2 .. '*',
      arg2,
    }
    for _, k in ipairs(keys) do
      if attrs[k] ~= nil then
        return attrs[k]
      end
    end
    return nil
  end
end
 end)(),
["GetChildren"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).children:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetDontSavePosition"]=function(self) local f = __F(self) return f.dontSavePosition end,
["GetEffectiveAlpha"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentAlpha then
    return __F(self).alpha
  else
    return __F(self).parent:GetEffectiveAlpha() * __F(self).alpha
  end
end
 end)(),
["GetFlattensRenderLayers"]=function(self) local f = __F(self) return f.flattensRenderLayers end,
["GetFrameLevel"]=function(self) local f = __F(self) return f.frameLevel end,
["GetFrameStrata"]=function(self) local f = __F(self) return f.frameStrata end,
["GetHitRectInsets"]=function(self) local f = __F(self) return f.hitLeft, f.hitRight, f.hitTop, f.hitBottom end,
["GetHyperlinksEnabled"]=function(self) local f = __F(self) return f.hyperlinksEnabled end,
["GetID"]=function(self) local f = __F(self) return f.id end,
["GetNumChildren"]=(function() return function(self)
  local n = 0
  for _ in __F(self).children:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetNumRegions"]=(function() return function(self)
  local n = 0
  for _ in __F(self).regions:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetPropagateKeyboardInput"]=function(self) local f = __F(self) return f.propagateKeyboardInput end,
["GetRegions"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).regions:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetResizeBounds"]=function(self) local f = __F(self) return f.minResizeWidth, f.minResizeHeight, f.maxResizeWidth, f.maxResizeHeight end,
["HasFixedFrameLevel"]=function(self) local f = __F(self) return f.hasFixedFrameLevel end,
["HasFixedFrameStrata"]=function(self) local f = __F(self) return f.hasFixedFrameStrata end,
["IsClampedToScreen"]=function(self) local f = __F(self) return f.isClampedToScreen end,
["IsMovable"]=function(self) local f = __F(self) return f.movable end,
["IsResizable"]=function(self) local f = __F(self) return f.resizable end,
["IsToplevel"]=function(self) local f = __F(self) return f.toplevel end,
["IsUserPlaced"]=function(self) local f = __F(self) return f.isUserPlaced end,
["SetAttributeNoHandler"]=(function() return function(self, name, value)
  __F(self).attributes[name] = value
end
 end)(),
["SetClampedToScreen"]=function(self, a0) local f = __F(self) f.isClampedToScreen = a0 end,
["SetDontSavePosition"]=function(self, a0) local f = __F(self) f.dontSavePosition = a0 end,
["SetFixedFrameLevel"]=function(self, a0) local f = __F(self) f.hasFixedFrameLevel = a0 end,
["SetFixedFrameStrata"]=function(self, a0) local f = __F(self) f.hasFixedFrameStrata = a0 end,
["SetFlattensRenderLayers"]=function(self, a0) local f = __F(self) f.flattensRenderLayers = a0 end,
["SetFrameLevel"]=(function() return function(self, level)
  __F(self).frameLevel = assert(tonumber(level), 'invalid level')
  for kid in __F(self).children:entries() do
    if not kid:HasFixedFrameLevel() then
      kid:SetFrameLevel(__F(self).frameLevel + 1)
    end
  end
end
 end)(),
["SetFrameStrata"]=function(self, a0) local f = __F(self) f.frameStrata = a0 end,
["SetHitRectInsets"]=function(self, a0, a1, a2, a3) local f = __F(self) f.hitLeft = a0 f.hitRight = a1 f.hitTop = a2 f.hitBottom = a3 end,
["SetHyperlinkPropagateToParent"]=function(self, a0) local f = __F(self) f.hyperlinkPropagateToParent = a0 end,
["SetHyperlinksEnabled"]=function(self, a0) local f = __F(self) f.hyperlinksEnabled = a0 end,
["SetID"]=function(self, a0) local f = __F(self) f.id = a0 end,
["SetMovable"]=function(self, a0) local f = __F(self) f.movable = a0 end,
["SetPropagateKeyboardInput"]=function(self, a0) local f = __F(self) f.propagateKeyboardInput = a0 end,
["SetResizable"]=function(self, a0) local f = __F(self) f.resizable = a0 end,
["SetResizeBounds"]=(function() return function(self, lw, lh, hw, hh)
  lw = assert(tonumber(lw))
  lh = assert(tonumber(lh))
  hw = tonumber(hw) or 0
  hh = tonumber(hh) or 0
  __F(self).minResizeWidth = lw
  __F(self).minResizeHeight = lh
  __F(self).maxResizeWidth = hw
  __F(self).maxResizeHeight = hh
end
 end)(),
["SetToplevel"]=function(self, a0) local f = __F(self) f.toplevel = a0 end,
["SetUserPlaced"]=function(self, a0) local f = __F(self) f.isUserPlaced = a0 end,
["GetCameraDistance"]=function(self) local f = __F(self) return f.cameraDistance end,
["GetCameraFacing"]=function(self) local f = __F(self) return f.cameraFacing end,
["GetCameraRoll"]=function(self) local f = __F(self) return f.cameraRoll end,
["GetDesaturation"]=function(self) local f = __F(self) return f.desaturation end,
["GetFacing"]=function(self) local f = __F(self) return f.facing end,
["GetFogFar"]=function(self) local f = __F(self) return f.fogFar end,
["GetFogNear"]=function(self) local f = __F(self) return f.fogNear end,
["GetModelAlpha"]=function(self) local f = __F(self) return f.modelAlpha end,
["GetModelScale"]=function(self) local f = __F(self) return f.modelScale end,
["GetPaused"]=function(self) local f = __F(self) return f.paused end,
["GetPitch"]=function(self) local f = __F(self) return f.pitch end,
["GetRoll"]=function(self) local f = __F(self) return f.roll end,
["GetShadowEffect"]=function(self) local f = __F(self) return f.shadowEffect end,
["SetCameraDistance"]=function(self, a0) local f = __F(self) f.cameraDistance = a0 end,
["SetCameraFacing"]=function(self, a0) local f = __F(self) f.cameraFacing = a0 end,
["SetCameraRoll"]=function(self, a0) local f = __F(self) f.cameraRoll = a0 end,
["SetDesaturation"]=function(self, a0) local f = __F(self) f.desaturation = a0 end,
["SetFacing"]=function(self, a0) local f = __F(self) f.facing = a0 end,
["SetFogFar"]=function(self, a0) local f = __F(self) f.fogFar = a0 end,
["SetFogNear"]=function(self, a0) local f = __F(self) f.fogNear = a0 end,
["SetModelAlpha"]=function(self, a0) local f = __F(self) f.modelAlpha = a0 end,
["SetModelScale"]=function(self, a0) local f = __F(self) f.modelScale = a0 end,
["SetPaused"]=function(self, a0) local f = __F(self) f.paused = a0 end,
["SetPitch"]=function(self, a0) local f = __F(self) f.pitch = a0 end,
["SetRoll"]=function(self, a0) local f = __F(self) f.roll = a0 end,
["SetShadowEffect"]=function(self, a0) local f = __F(self) f.shadowEffect = a0 end,
["GetDoBlend"]=function(self) local f = __F(self) return f.doBlend end,
["GetKeepModelOnHide"]=function(self) local f = __F(self) return f.keepModelOnHide end,
["SetDoBlend"]=function(self, a0) local f = __F(self) f.doBlend = a0 end,
["SetKeepModelOnHide"]=function(self, a0) local f = __F(self) f.keepModelOnHide = a0 end}
INIT["Texture"] = {["forbidden"]=false,["alpha"]=1,["scale"]=1,["shown"]=true,["collapsesLayout"]=false,["dirty"]=false,["explicitlyProtected"]=false,["height"]=0,["isIgnoringParentAlpha"]=false,["isIgnoringParentScale"]=false,["mouseClickEnabled"]=false,["mouseMotionEnabled"]=false,["mouseWheelEnabled"]=false,["valid"]=false,["width"]=0,["layer"]="ARTWORK",["sublevel"]=0,["vertexColorB"]=1,["vertexColorG"]=1,["vertexColorR"]=1,["blendMode"]="BLEND",["blx"]=0,["bly"]=1,["brx"]=1,["bry"]=1,["desaturation"]=0,["horizTile"]=false,["texelSnappingBias"]=0.3,["tlx"]=0,["tly"]=0,["trx"]=1,["try"]=0,["vertTile"]=false}
OT["Texture"] = {["GetAnimationGroups"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).animationGroups:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetAlpha"]=function(self) local f = __F(self) return f.alpha end,
["GetScale"]=function(self) local f = __F(self) return f.scale end,
["IsShown"]=function(self) local f = __F(self) return f.shown end,
["SetAlpha"]=(function() return function(self, alpha)
  __F(self).alpha = alpha < 0 and 0 or alpha > 1 and 1 or alpha
end
 end)(),
["SetScale"]=(function() return function(self, scale)
  if scale > 0 then
    __F(self).scale = scale
  end
end
 end)(),
["CollapsesLayout"]=function(self) local f = __F(self) return f.collapsesLayout end,
["EnableMouse"]=(function() return function(self, value)
  __F(self).mouseClickEnabled = not not value
  __F(self).mouseMotionEnabled = not not value
end
 end)(),
["EnableMouseWheel"]=function(self, a0) local f = __F(self) f.mouseWheelEnabled = a0 end,
["GetEffectiveScale"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentScale then
    return __F(self).scale
  else
    return __F(self).parent:GetEffectiveScale() * __F(self).scale
  end
end
 end)(),
["IsIgnoringParentAlpha"]=function(self) local f = __F(self) return f.isIgnoringParentAlpha end,
["IsIgnoringParentScale"]=function(self) local f = __F(self) return f.isIgnoringParentScale end,
["IsMouseClickEnabled"]=function(self) local f = __F(self) return f.mouseClickEnabled end,
["IsMouseEnabled"]=(function() return function(self)
  return __F(self).mouseClickEnabled and __F(self).mouseMotionEnabled
end
 end)(),
["IsMouseMotionEnabled"]=function(self) local f = __F(self) return f.mouseMotionEnabled end,
["IsMouseWheelEnabled"]=function(self) local f = __F(self) return f.mouseWheelEnabled end,
["IsProtected"]=(function() return function(self)
  -- TODO walk anchor hierarchy
  return __F(self).explicitlyProtected, __F(self).explicitlyProtected
end
 end)(),
["SetCollapsesLayout"]=function(self, a0) local f = __F(self) f.collapsesLayout = a0 end,
["SetIgnoreParentAlpha"]=function(self, a0) local f = __F(self) f.isIgnoringParentAlpha = a0 end,
["SetIgnoreParentScale"]=function(self, a0) local f = __F(self) f.isIgnoringParentScale = a0 end,
["SetMouseClickEnabled"]=function(self, a0) local f = __F(self) f.mouseClickEnabled = a0 end,
["SetMouseMotionEnabled"]=function(self, a0) local f = __F(self) f.mouseMotionEnabled = a0 end,
["GetDrawLayer"]=function(self) local f = __F(self) return f.layer, f.sublevel end,
["GetVertexColor"]=function(self) local f = __F(self) return f.vertexColorR, f.vertexColorG, f.vertexColorB, f.alpha end,
["SetDrawLayer"]=function(self, a0, a1) local f = __F(self) f.layer = a0 f.sublevel = a1 end,
["SetVertexColor"]=(function() return function(self, r, g, b, a)
  __F(self).vertexColorR = r
  __F(self).vertexColorG = g
  __F(self).vertexColorB = b
  __F(self).alpha = a or __F(self).alpha
end
 end)(),
["GetAtlas"]=function(self) local f = __F(self) return f.atlas end,
["GetBlendMode"]=function(self) local f = __F(self) return f.blendMode end,
["GetDesaturation"]=function(self) local f = __F(self) return f.desaturation end,
["GetHorizTile"]=function(self) local f = __F(self) return f.horizTile end,
["GetTexCoord"]=function(self) local f = __F(self) return f.tlx, f.tly, f.blx, f.bly, f.trx, f.try, f.brx, f.bry end,
["GetTexelSnappingBias"]=function(self) local f = __F(self) return f.texelSnappingBias end,
["GetVertTile"]=function(self) local f = __F(self) return f.vertTile end,
["SetBlendMode"]=function(self, a0) local f = __F(self) f.blendMode = a0 end,
["SetColorTexture"]=(function() return function(self, r, g, b, a)
  __F(self).colorTextureR = assert(tonumber(r))
  __F(self).colorTextureG = assert(tonumber(g))
  __F(self).colorTextureB = assert(tonumber(b))
  __F(self).colorTextureA = tonumber(a) or 1
  __F(self).texture = nil
  __F(self).atlas = nil
end
 end)(),
["SetDesaturation"]=function(self, a0) local f = __F(self) f.desaturation = a0 end,
["SetGradient"]=(function() return function(self)
  -- TODO actually store gradient information, issue #467
  self:SetVertexColor(1, 1, 1, 1)
end
 end)(),
["SetHorizTile"]=function(self, a0) local f = __F(self) f.horizTile = a0 end,
["SetMask"]=function(self, a0) local f = __F(self) f.maskName = a0 end,
["SetTexCoord"]=(function() return function(self, a1, a2, a3, a4, a5, a6, a7, a8)
  a1 = assert(tonumber(a1))
  a2 = assert(tonumber(a2))
  a3 = assert(tonumber(a3))
  a4 = assert(tonumber(a4))
  if tonumber(a5) then
    a5 = assert(tonumber(a5))
    a6 = assert(tonumber(a6))
    a7 = assert(tonumber(a7))
    a8 = assert(tonumber(a8))
    __F(self).tlx = a1
    __F(self).tly = a2
    __F(self).blx = a3
    __F(self).bly = a4
    __F(self).trx = a5
    __F(self).try = a6
    __F(self).brx = a7
    __F(self).bry = a8
  else
    __F(self).tlx = a1
    __F(self).tly = a3
    __F(self).blx = a1
    __F(self).bly = a4
    __F(self).trx = a2
    __F(self).try = a3
    __F(self).brx = a2
    __F(self).bry = a4
  end
end
 end)(),
["SetTexelSnappingBias"]=function(self, a0) local f = __F(self) f.texelSnappingBias = a0 end,
["SetTexture"]=(function() return function(self, tex)
  __F(self).colorTextureR = nil
  __F(self).colorTextureG = nil
  __F(self).colorTextureB = nil
  __F(self).colorTextureA = nil
  __F(self).atlas = nil
  __F(self).texture = tonumber(tex) or tostring(tex)
  return true
end
 end)(),
["SetVertTile"]=function(self, a0) local f = __F(self) f.vertTile = a0 end}
INIT["TextureBase"] = {["forbidden"]=false,["alpha"]=1,["scale"]=1,["shown"]=true,["collapsesLayout"]=false,["dirty"]=false,["explicitlyProtected"]=false,["height"]=0,["isIgnoringParentAlpha"]=false,["isIgnoringParentScale"]=false,["mouseClickEnabled"]=false,["mouseMotionEnabled"]=false,["mouseWheelEnabled"]=false,["valid"]=false,["width"]=0,["layer"]="ARTWORK",["sublevel"]=0,["vertexColorB"]=1,["vertexColorG"]=1,["vertexColorR"]=1,["blendMode"]="BLEND",["blx"]=0,["bly"]=1,["brx"]=1,["bry"]=1,["desaturation"]=0,["horizTile"]=false,["texelSnappingBias"]=0.3,["tlx"]=0,["tly"]=0,["trx"]=1,["try"]=0,["vertTile"]=false}
OT["TextureBase"] = {["GetAnimationGroups"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).animationGroups:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetAlpha"]=function(self) local f = __F(self) return f.alpha end,
["GetScale"]=function(self) local f = __F(self) return f.scale end,
["IsShown"]=function(self) local f = __F(self) return f.shown end,
["SetAlpha"]=(function() return function(self, alpha)
  __F(self).alpha = alpha < 0 and 0 or alpha > 1 and 1 or alpha
end
 end)(),
["SetScale"]=(function() return function(self, scale)
  if scale > 0 then
    __F(self).scale = scale
  end
end
 end)(),
["CollapsesLayout"]=function(self) local f = __F(self) return f.collapsesLayout end,
["EnableMouse"]=(function() return function(self, value)
  __F(self).mouseClickEnabled = not not value
  __F(self).mouseMotionEnabled = not not value
end
 end)(),
["EnableMouseWheel"]=function(self, a0) local f = __F(self) f.mouseWheelEnabled = a0 end,
["GetEffectiveScale"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentScale then
    return __F(self).scale
  else
    return __F(self).parent:GetEffectiveScale() * __F(self).scale
  end
end
 end)(),
["IsIgnoringParentAlpha"]=function(self) local f = __F(self) return f.isIgnoringParentAlpha end,
["IsIgnoringParentScale"]=function(self) local f = __F(self) return f.isIgnoringParentScale end,
["IsMouseClickEnabled"]=function(self) local f = __F(self) return f.mouseClickEnabled end,
["IsMouseEnabled"]=(function() return function(self)
  return __F(self).mouseClickEnabled and __F(self).mouseMotionEnabled
end
 end)(),
["IsMouseMotionEnabled"]=function(self) local f = __F(self) return f.mouseMotionEnabled end,
["IsMouseWheelEnabled"]=function(self) local f = __F(self) return f.mouseWheelEnabled end,
["IsProtected"]=(function() return function(self)
  -- TODO walk anchor hierarchy
  return __F(self).explicitlyProtected, __F(self).explicitlyProtected
end
 end)(),
["SetCollapsesLayout"]=function(self, a0) local f = __F(self) f.collapsesLayout = a0 end,
["SetIgnoreParentAlpha"]=function(self, a0) local f = __F(self) f.isIgnoringParentAlpha = a0 end,
["SetIgnoreParentScale"]=function(self, a0) local f = __F(self) f.isIgnoringParentScale = a0 end,
["SetMouseClickEnabled"]=function(self, a0) local f = __F(self) f.mouseClickEnabled = a0 end,
["SetMouseMotionEnabled"]=function(self, a0) local f = __F(self) f.mouseMotionEnabled = a0 end,
["GetDrawLayer"]=function(self) local f = __F(self) return f.layer, f.sublevel end,
["GetVertexColor"]=function(self) local f = __F(self) return f.vertexColorR, f.vertexColorG, f.vertexColorB, f.alpha end,
["SetDrawLayer"]=function(self, a0, a1) local f = __F(self) f.layer = a0 f.sublevel = a1 end,
["SetVertexColor"]=(function() return function(self, r, g, b, a)
  __F(self).vertexColorR = r
  __F(self).vertexColorG = g
  __F(self).vertexColorB = b
  __F(self).alpha = a or __F(self).alpha
end
 end)(),
["GetAtlas"]=function(self) local f = __F(self) return f.atlas end,
["GetBlendMode"]=function(self) local f = __F(self) return f.blendMode end,
["GetDesaturation"]=function(self) local f = __F(self) return f.desaturation end,
["GetHorizTile"]=function(self) local f = __F(self) return f.horizTile end,
["GetTexCoord"]=function(self) local f = __F(self) return f.tlx, f.tly, f.blx, f.bly, f.trx, f.try, f.brx, f.bry end,
["GetTexelSnappingBias"]=function(self) local f = __F(self) return f.texelSnappingBias end,
["GetVertTile"]=function(self) local f = __F(self) return f.vertTile end,
["SetBlendMode"]=function(self, a0) local f = __F(self) f.blendMode = a0 end,
["SetColorTexture"]=(function() return function(self, r, g, b, a)
  __F(self).colorTextureR = assert(tonumber(r))
  __F(self).colorTextureG = assert(tonumber(g))
  __F(self).colorTextureB = assert(tonumber(b))
  __F(self).colorTextureA = tonumber(a) or 1
  __F(self).texture = nil
  __F(self).atlas = nil
end
 end)(),
["SetDesaturation"]=function(self, a0) local f = __F(self) f.desaturation = a0 end,
["SetGradient"]=(function() return function(self)
  -- TODO actually store gradient information, issue #467
  self:SetVertexColor(1, 1, 1, 1)
end
 end)(),
["SetHorizTile"]=function(self, a0) local f = __F(self) f.horizTile = a0 end,
["SetMask"]=function(self, a0) local f = __F(self) f.maskName = a0 end,
["SetTexCoord"]=(function() return function(self, a1, a2, a3, a4, a5, a6, a7, a8)
  a1 = assert(tonumber(a1))
  a2 = assert(tonumber(a2))
  a3 = assert(tonumber(a3))
  a4 = assert(tonumber(a4))
  if tonumber(a5) then
    a5 = assert(tonumber(a5))
    a6 = assert(tonumber(a6))
    a7 = assert(tonumber(a7))
    a8 = assert(tonumber(a8))
    __F(self).tlx = a1
    __F(self).tly = a2
    __F(self).blx = a3
    __F(self).bly = a4
    __F(self).trx = a5
    __F(self).try = a6
    __F(self).brx = a7
    __F(self).bry = a8
  else
    __F(self).tlx = a1
    __F(self).tly = a3
    __F(self).blx = a1
    __F(self).bly = a4
    __F(self).trx = a2
    __F(self).try = a3
    __F(self).brx = a2
    __F(self).bry = a4
  end
end
 end)(),
["SetTexelSnappingBias"]=function(self, a0) local f = __F(self) f.texelSnappingBias = a0 end,
["SetTexture"]=(function() return function(self, tex)
  __F(self).colorTextureR = nil
  __F(self).colorTextureG = nil
  __F(self).colorTextureB = nil
  __F(self).colorTextureA = nil
  __F(self).atlas = nil
  __F(self).texture = tonumber(tex) or tostring(tex)
  return true
end
 end)(),
["SetVertTile"]=function(self, a0) local f = __F(self) f.vertTile = a0 end}
INIT["TextureCoord"] = {["forbidden"]=false,["endDelay"]=0,["order"]=0,["smoothing"]="NONE",["smoothProgress"]=0,["startDelay"]=0,["offsetX"]=0,["offsetY"]=0}
OT["TextureCoord"] = {["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetEndDelay"]=function(self) local f = __F(self) return f.endDelay end,
["GetOrder"]=function(self) local f = __F(self) return f.order end,
["GetRegionParent"]=(function() return function(self)
  return __F(self).parent.parent
end
 end)(),
["GetSmoothing"]=function(self) local f = __F(self) return f.smoothing end,
["GetSmoothProgress"]=function(self) local f = __F(self) return f.smoothProgress end,
["GetStartDelay"]=function(self) local f = __F(self) return f.startDelay end,
["GetTarget"]=(function() return function(self)
  -- TODO decouple from this default
  return __F(self).parent.parent
end
 end)(),
["SetOrder"]=function(self, a0) local f = __F(self) f.order = a0 end,
["SetSmoothing"]=function(self, a0) local f = __F(self) f.smoothing = a0 end,
["SetSmoothProgress"]=function(self, a0) local f = __F(self) f.smoothProgress = a0 end,
["GetOffset"]=function(self) local f = __F(self) return f.offsetX, f.offsetY end,
["SetOffset"]=function(self, a0, a1) local f = __F(self) f.offsetX = a0 f.offsetY = a1 end}
INIT["Translation"] = {["forbidden"]=false,["endDelay"]=0,["order"]=0,["smoothing"]="NONE",["smoothProgress"]=0,["startDelay"]=0,["offsetX"]=0,["offsetY"]=0}
OT["Translation"] = {["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetEndDelay"]=function(self) local f = __F(self) return f.endDelay end,
["GetOrder"]=function(self) local f = __F(self) return f.order end,
["GetRegionParent"]=(function() return function(self)
  return __F(self).parent.parent
end
 end)(),
["GetSmoothing"]=function(self) local f = __F(self) return f.smoothing end,
["GetSmoothProgress"]=function(self) local f = __F(self) return f.smoothProgress end,
["GetStartDelay"]=function(self) local f = __F(self) return f.startDelay end,
["GetTarget"]=(function() return function(self)
  -- TODO decouple from this default
  return __F(self).parent.parent
end
 end)(),
["SetOrder"]=function(self, a0) local f = __F(self) f.order = a0 end,
["SetSmoothing"]=function(self, a0) local f = __F(self) f.smoothing = a0 end,
["SetSmoothProgress"]=function(self, a0) local f = __F(self) f.smoothProgress = a0 end,
["GetOffset"]=function(self) local f = __F(self) return f.offsetX, f.offsetY end,
["SetOffset"]=function(self, a0, a1) local f = __F(self) f.offsetX = a0 f.offsetY = a1 end}
INIT["TranslationBase"] = {["forbidden"]=false,["endDelay"]=0,["order"]=0,["smoothing"]="NONE",["smoothProgress"]=0,["startDelay"]=0,["offsetX"]=0,["offsetY"]=0}
OT["TranslationBase"] = {["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetEndDelay"]=function(self) local f = __F(self) return f.endDelay end,
["GetOrder"]=function(self) local f = __F(self) return f.order end,
["GetRegionParent"]=(function() return function(self)
  return __F(self).parent.parent
end
 end)(),
["GetSmoothing"]=function(self) local f = __F(self) return f.smoothing end,
["GetSmoothProgress"]=function(self) local f = __F(self) return f.smoothProgress end,
["GetStartDelay"]=function(self) local f = __F(self) return f.startDelay end,
["GetTarget"]=(function() return function(self)
  -- TODO decouple from this default
  return __F(self).parent.parent
end
 end)(),
["SetOrder"]=function(self, a0) local f = __F(self) f.order = a0 end,
["SetSmoothing"]=function(self, a0) local f = __F(self) f.smoothing = a0 end,
["SetSmoothProgress"]=function(self, a0) local f = __F(self) f.smoothProgress = a0 end,
["GetOffset"]=function(self) local f = __F(self) return f.offsetX, f.offsetY end,
["SetOffset"]=function(self, a0, a1) local f = __F(self) f.offsetX = a0 f.offsetY = a1 end}
INIT["UIObject"] = {["forbidden"]=false}
OT["UIObject"] = {["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)()}
INIT["UnitPositionFrame"] = {["forbidden"]=false,["alpha"]=1,["scale"]=1,["shown"]=true,["collapsesLayout"]=false,["dirty"]=false,["explicitlyProtected"]=false,["height"]=0,["isIgnoringParentAlpha"]=false,["isIgnoringParentScale"]=false,["mouseClickEnabled"]=false,["mouseMotionEnabled"]=false,["mouseWheelEnabled"]=false,["valid"]=false,["width"]=0,["dontSavePosition"]=false,["flattensRenderLayers"]=false,["frameLevel"]=0,["frameStrata"]="MEDIUM",["hasFixedFrameLevel"]=false,["hasFixedFrameStrata"]=false,["hitBottom"]=0,["hitLeft"]=0,["hitRight"]=0,["hitTop"]=0,["hyperlinkPropagateToParent"]=false,["hyperlinksEnabled"]=false,["id"]=0,["isClampedToScreen"]=false,["isUserPlaced"]=false,["maxResizeHeight"]=0,["maxResizeWidth"]=0,["minResizeHeight"]=0,["minResizeWidth"]=0,["movable"]=false,["propagateKeyboardInput"]=false,["resizable"]=false,["toplevel"]=false,["playerPingScale"]=1,["uiMapID"]=0}
OT["UnitPositionFrame"] = {["GetAnimationGroups"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).animationGroups:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetAlpha"]=function(self) local f = __F(self) return f.alpha end,
["GetScale"]=function(self) local f = __F(self) return f.scale end,
["IsShown"]=function(self) local f = __F(self) return f.shown end,
["SetAlpha"]=(function() return function(self, alpha)
  __F(self).alpha = alpha < 0 and 0 or alpha > 1 and 1 or alpha
end
 end)(),
["SetScale"]=(function() return function(self, scale)
  if scale > 0 then
    __F(self).scale = scale
  end
end
 end)(),
["CollapsesLayout"]=function(self) local f = __F(self) return f.collapsesLayout end,
["EnableMouse"]=(function() return function(self, value)
  __F(self).mouseClickEnabled = not not value
  __F(self).mouseMotionEnabled = not not value
end
 end)(),
["EnableMouseWheel"]=function(self, a0) local f = __F(self) f.mouseWheelEnabled = a0 end,
["GetEffectiveScale"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentScale then
    return __F(self).scale
  else
    return __F(self).parent:GetEffectiveScale() * __F(self).scale
  end
end
 end)(),
["IsIgnoringParentAlpha"]=function(self) local f = __F(self) return f.isIgnoringParentAlpha end,
["IsIgnoringParentScale"]=function(self) local f = __F(self) return f.isIgnoringParentScale end,
["IsMouseClickEnabled"]=function(self) local f = __F(self) return f.mouseClickEnabled end,
["IsMouseEnabled"]=(function() return function(self)
  return __F(self).mouseClickEnabled and __F(self).mouseMotionEnabled
end
 end)(),
["IsMouseMotionEnabled"]=function(self) local f = __F(self) return f.mouseMotionEnabled end,
["IsMouseWheelEnabled"]=function(self) local f = __F(self) return f.mouseWheelEnabled end,
["IsProtected"]=(function() return function(self)
  -- TODO walk anchor hierarchy
  return __F(self).explicitlyProtected, __F(self).explicitlyProtected
end
 end)(),
["SetCollapsesLayout"]=function(self, a0) local f = __F(self) f.collapsesLayout = a0 end,
["SetIgnoreParentAlpha"]=function(self, a0) local f = __F(self) f.isIgnoringParentAlpha = a0 end,
["SetIgnoreParentScale"]=function(self, a0) local f = __F(self) f.isIgnoringParentScale = a0 end,
["SetMouseClickEnabled"]=function(self, a0) local f = __F(self) f.mouseClickEnabled = a0 end,
["SetMouseMotionEnabled"]=function(self, a0) local f = __F(self) f.mouseMotionEnabled = a0 end,
["DoesHyperlinkPropagateToParent"]=function(self) local f = __F(self) return f.hyperlinkPropagateToParent end,
["GetAttribute"]=(function() return function(self, arg1, arg2, ...)
  local attrs = __F(self).attributes
  if arg1 and not arg2 then
    return attrs[arg1]
  elseif not arg2 or select('#', ...) == 0 then
    local taint = _G.THETAINT and '\nLua Taint: ' .. _G.THETAINT or ''
    error('Arguments: ("name")' .. taint, 0)
  else
    arg1 = arg1 or ''
    local arg3 = (...) or ''
    local keys = {
      arg1 .. arg2 .. arg3,
      '*' .. arg2 .. arg3,
      arg1 .. arg2 .. '*',
      '*' .. arg2 .. '*',
      arg2,
    }
    for _, k in ipairs(keys) do
      if attrs[k] ~= nil then
        return attrs[k]
      end
    end
    return nil
  end
end
 end)(),
["GetChildren"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).children:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetDontSavePosition"]=function(self) local f = __F(self) return f.dontSavePosition end,
["GetEffectiveAlpha"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentAlpha then
    return __F(self).alpha
  else
    return __F(self).parent:GetEffectiveAlpha() * __F(self).alpha
  end
end
 end)(),
["GetFlattensRenderLayers"]=function(self) local f = __F(self) return f.flattensRenderLayers end,
["GetFrameLevel"]=function(self) local f = __F(self) return f.frameLevel end,
["GetFrameStrata"]=function(self) local f = __F(self) return f.frameStrata end,
["GetHitRectInsets"]=function(self) local f = __F(self) return f.hitLeft, f.hitRight, f.hitTop, f.hitBottom end,
["GetHyperlinksEnabled"]=function(self) local f = __F(self) return f.hyperlinksEnabled end,
["GetID"]=function(self) local f = __F(self) return f.id end,
["GetNumChildren"]=(function() return function(self)
  local n = 0
  for _ in __F(self).children:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetNumRegions"]=(function() return function(self)
  local n = 0
  for _ in __F(self).regions:entries() do
    n = n + 1
  end
  return n
end
 end)(),
["GetPropagateKeyboardInput"]=function(self) local f = __F(self) return f.propagateKeyboardInput end,
["GetRegions"]=(function() return function(self)
  local ret = {}
  for kid in __F(self).regions:entries() do
    table.insert(ret, kid)
  end
  return unpack(ret)
end
 end)(),
["GetResizeBounds"]=function(self) local f = __F(self) return f.minResizeWidth, f.minResizeHeight, f.maxResizeWidth, f.maxResizeHeight end,
["HasFixedFrameLevel"]=function(self) local f = __F(self) return f.hasFixedFrameLevel end,
["HasFixedFrameStrata"]=function(self) local f = __F(self) return f.hasFixedFrameStrata end,
["IsClampedToScreen"]=function(self) local f = __F(self) return f.isClampedToScreen end,
["IsMovable"]=function(self) local f = __F(self) return f.movable end,
["IsResizable"]=function(self) local f = __F(self) return f.resizable end,
["IsToplevel"]=function(self) local f = __F(self) return f.toplevel end,
["IsUserPlaced"]=function(self) local f = __F(self) return f.isUserPlaced end,
["SetAttributeNoHandler"]=(function() return function(self, name, value)
  __F(self).attributes[name] = value
end
 end)(),
["SetClampedToScreen"]=function(self, a0) local f = __F(self) f.isClampedToScreen = a0 end,
["SetDontSavePosition"]=function(self, a0) local f = __F(self) f.dontSavePosition = a0 end,
["SetFixedFrameLevel"]=function(self, a0) local f = __F(self) f.hasFixedFrameLevel = a0 end,
["SetFixedFrameStrata"]=function(self, a0) local f = __F(self) f.hasFixedFrameStrata = a0 end,
["SetFlattensRenderLayers"]=function(self, a0) local f = __F(self) f.flattensRenderLayers = a0 end,
["SetFrameLevel"]=(function() return function(self, level)
  __F(self).frameLevel = assert(tonumber(level), 'invalid level')
  for kid in __F(self).children:entries() do
    if not kid:HasFixedFrameLevel() then
      kid:SetFrameLevel(__F(self).frameLevel + 1)
    end
  end
end
 end)(),
["SetFrameStrata"]=function(self, a0) local f = __F(self) f.frameStrata = a0 end,
["SetHitRectInsets"]=function(self, a0, a1, a2, a3) local f = __F(self) f.hitLeft = a0 f.hitRight = a1 f.hitTop = a2 f.hitBottom = a3 end,
["SetHyperlinkPropagateToParent"]=function(self, a0) local f = __F(self) f.hyperlinkPropagateToParent = a0 end,
["SetHyperlinksEnabled"]=function(self, a0) local f = __F(self) f.hyperlinksEnabled = a0 end,
["SetID"]=function(self, a0) local f = __F(self) f.id = a0 end,
["SetMovable"]=function(self, a0) local f = __F(self) f.movable = a0 end,
["SetPropagateKeyboardInput"]=function(self, a0) local f = __F(self) f.propagateKeyboardInput = a0 end,
["SetResizable"]=function(self, a0) local f = __F(self) f.resizable = a0 end,
["SetResizeBounds"]=(function() return function(self, lw, lh, hw, hh)
  lw = assert(tonumber(lw))
  lh = assert(tonumber(lh))
  hw = tonumber(hw) or 0
  hh = tonumber(hh) or 0
  __F(self).minResizeWidth = lw
  __F(self).minResizeHeight = lh
  __F(self).maxResizeWidth = hw
  __F(self).maxResizeHeight = hh
end
 end)(),
["SetToplevel"]=function(self, a0) local f = __F(self) f.toplevel = a0 end,
["SetUserPlaced"]=function(self, a0) local f = __F(self) f.isUserPlaced = a0 end,
["GetPlayerPingScale"]=function(self) local f = __F(self) return f.playerPingScale end,
["GetUiMapID"]=function(self) local f = __F(self) return f.uiMapID end,
["SetPlayerPingScale"]=function(self, a0) local f = __F(self) f.playerPingScale = a0 end,
["SetUiMapID"]=function(self, a0) local f = __F(self) f.uiMapID = a0 end}
INIT["VectorGraphics"] = {["forbidden"]=false,["alpha"]=1,["scale"]=1,["shown"]=true,["collapsesLayout"]=false,["dirty"]=false,["explicitlyProtected"]=false,["height"]=0,["isIgnoringParentAlpha"]=false,["isIgnoringParentScale"]=false,["mouseClickEnabled"]=false,["mouseMotionEnabled"]=false,["mouseWheelEnabled"]=false,["valid"]=false,["width"]=0,["layer"]="ARTWORK",["sublevel"]=0,["vertexColorB"]=1,["vertexColorG"]=1,["vertexColorR"]=1}
OT["VectorGraphics"] = {["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetAlpha"]=function(self) local f = __F(self) return f.alpha end,
["GetScale"]=function(self) local f = __F(self) return f.scale end,
["IsShown"]=function(self) local f = __F(self) return f.shown end,
["SetAlpha"]=(function() return function(self, alpha)
  __F(self).alpha = alpha < 0 and 0 or alpha > 1 and 1 or alpha
end
 end)(),
["SetScale"]=(function() return function(self, scale)
  if scale > 0 then
    __F(self).scale = scale
  end
end
 end)(),
["CollapsesLayout"]=function(self) local f = __F(self) return f.collapsesLayout end,
["EnableMouse"]=(function() return function(self, value)
  __F(self).mouseClickEnabled = not not value
  __F(self).mouseMotionEnabled = not not value
end
 end)(),
["EnableMouseWheel"]=function(self, a0) local f = __F(self) f.mouseWheelEnabled = a0 end,
["GetEffectiveScale"]=(function() return function(self)
  if not __F(self).parent or __F(self).isIgnoringParentScale then
    return __F(self).scale
  else
    return __F(self).parent:GetEffectiveScale() * __F(self).scale
  end
end
 end)(),
["IsIgnoringParentAlpha"]=function(self) local f = __F(self) return f.isIgnoringParentAlpha end,
["IsIgnoringParentScale"]=function(self) local f = __F(self) return f.isIgnoringParentScale end,
["IsMouseClickEnabled"]=function(self) local f = __F(self) return f.mouseClickEnabled end,
["IsMouseEnabled"]=(function() return function(self)
  return __F(self).mouseClickEnabled and __F(self).mouseMotionEnabled
end
 end)(),
["IsMouseMotionEnabled"]=function(self) local f = __F(self) return f.mouseMotionEnabled end,
["IsMouseWheelEnabled"]=function(self) local f = __F(self) return f.mouseWheelEnabled end,
["IsProtected"]=(function() return function(self)
  -- TODO walk anchor hierarchy
  return __F(self).explicitlyProtected, __F(self).explicitlyProtected
end
 end)(),
["SetCollapsesLayout"]=function(self, a0) local f = __F(self) f.collapsesLayout = a0 end,
["SetIgnoreParentAlpha"]=function(self, a0) local f = __F(self) f.isIgnoringParentAlpha = a0 end,
["SetIgnoreParentScale"]=function(self, a0) local f = __F(self) f.isIgnoringParentScale = a0 end,
["SetMouseClickEnabled"]=function(self, a0) local f = __F(self) f.mouseClickEnabled = a0 end,
["SetMouseMotionEnabled"]=function(self, a0) local f = __F(self) f.mouseMotionEnabled = a0 end,
["GetDrawLayer"]=function(self) local f = __F(self) return f.layer, f.sublevel end,
["GetVertexColor"]=function(self) local f = __F(self) return f.vertexColorR, f.vertexColorG, f.vertexColorB, f.alpha end,
["SetDrawLayer"]=function(self, a0, a1) local f = __F(self) f.layer = a0 f.sublevel = a1 end,
["SetVertexColor"]=(function() return function(self, r, g, b, a)
  __F(self).vertexColorR = r
  __F(self).vertexColorG = g
  __F(self).vertexColorB = b
  __F(self).alpha = a or __F(self).alpha
end
 end)()}
INIT["VertexColor"] = {["forbidden"]=false,["endDelay"]=0,["order"]=0,["smoothing"]="NONE",["smoothProgress"]=0,["startDelay"]=0}
OT["VertexColor"] = {["GetName"]=function(self) local f = __F(self) return f.name end,
["IsForbidden"]=function(self) local f = __F(self) return f.forbidden end,
["SetForbidden"]=(function() return function(self)
  __F(self).forbidden = true
end
 end)(),
["GetParent"]=function(self) local f = __F(self) return f.parent end,
["GetEndDelay"]=function(self) local f = __F(self) return f.endDelay end,
["GetOrder"]=function(self) local f = __F(self) return f.order end,
["GetRegionParent"]=(function() return function(self)
  return __F(self).parent.parent
end
 end)(),
["GetSmoothing"]=function(self) local f = __F(self) return f.smoothing end,
["GetSmoothProgress"]=function(self) local f = __F(self) return f.smoothProgress end,
["GetStartDelay"]=function(self) local f = __F(self) return f.startDelay end,
["GetTarget"]=(function() return function(self)
  -- TODO decouple from this default
  return __F(self).parent.parent
end
 end)(),
["SetOrder"]=function(self, a0) local f = __F(self) f.order = a0 end,
["SetSmoothing"]=function(self, a0) local f = __F(self) f.smoothing = a0 end,
["SetSmoothProgress"]=function(self, a0) local f = __F(self) f.smoothProgress = a0 end}
