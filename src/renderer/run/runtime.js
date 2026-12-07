import * as fengari from 'fengari';
import { buildRegion, Layout, walk, FRAME_TYPES } from '../ui/engine.js';
import { makeMeasure } from '../ui/draw.js';

const ANIM_LB = v => { let eq = ''; while (String(v).includes(']' + eq + ']')) eq += '='; return '[' + eq + '[' + v + ']' + eq + ']'; };
const ANIM_ARGS = { OnUpdate: 'self, elapsed', OnLoop: 'self, loopState', OnFinished: 'self, requested', OnStop: 'self, requested' };
const animScripts = (el, file) => {
  const lb = ANIM_LB;
  const sc = Array.from(el.children).find(c => c.tagName === 'Scripts');
  if (!sc) return '{}';
  const out = [];
  for (const h of Array.from(sc.children)) {
    const fname = h.getAttribute('function'), meth = h.getAttribute('method'), body = h.textContent;
    if (fname) out.push('{h=' + lb(h.tagName) + ',func=' + lb(fname) + '}');
    else if (meth) out.push('{h=' + lb(h.tagName) + ',meth=' + lb(meth) + '}');
    else if (body && body.trim()) out.push('{h=' + lb(h.tagName) + ',code=' + lb('return function(' + (ANIM_ARGS[h.tagName] || 'self, ...') + ') ' + body + '\nend') + ',file=' + lb(file) + '}');
  }
  return '{' + out.join(',') + '}';
};
const attrSpec = el => Array.from(el.attributes).map(q => '[ ' + ANIM_LB(q.name) + ' ]=' + ANIM_LB(q.value)).join(',');
export const animSpec = (a, file) => {
  const sub = [];
  for (const c of Array.from(a.children)) {
    if (c.tagName === 'Scripts') continue;
    const off = Array.from(c.children).find(q => q.tagName === 'Offset');
    sub.push('{tag=' + ANIM_LB(c.tagName) + ',attrs={' + attrSpec(c) + '}' + (off ? ',x=' + (+(off.getAttribute('x') || 0)) + ',y=' + (+(off.getAttribute('y') || 0)) : '') + '}');
  }
  return '{tag=' + ANIM_LB(a.tagName) + ',attrs={' + attrSpec(a) + '},sub={' + sub.join(',') + '},scripts=' + animScripts(a, file) + '}';
};
export const animGroupSpec = (g, file) => {
  const anims = [];
  for (const a of Array.from(g.children)) if (a.tagName !== 'Scripts') anims.push(animSpec(a, file));
  return '{attrs={' + attrSpec(g) + '},anims={' + anims.join(',') + '},scripts=' + animScripts(g, file) + '}';
};
import PRELUDE from './prelude.lua';

const SCRIPT_LIMIT_MS = 10000;

const { lua, lauxlib, lualib, to_luastring, to_jsstring } = fengari;
const lc = s => String(s || '').toLowerCase();
const TYPE_NAMES = { frame: 'Frame', button: 'Button', checkbutton: 'CheckButton', editbox: 'EditBox', slider: 'Slider', statusbar: 'StatusBar', scrollframe: 'ScrollFrame', cooldown: 'Cooldown', gametooltip: 'GameTooltip', model: 'Model', playermodel: 'PlayerModel', dressupmodel: 'DressUpModel', modelscene: 'ModelScene', messageframe: 'MessageFrame', scrollingmessageframe: 'ScrollingMessageFrame', simplehtml: 'SimpleHTML', colorselect: 'ColorSelect', minimap: 'Minimap', auracontainer: 'AuraContainer', texture: 'Texture', fontstring: 'FontString', line: 'Line', masktexture: 'MaskTexture', font: 'Font' };
const BLIZZ_LUA = ["blizzard_sharedxmlbase/compat.lua", "blizzard_sharedxmlbase/errorutil.lua", "blizzard_sharedxmlbase/mixin.lua", "blizzard_sharedxmlbase/tableutil.lua", "blizzard_sharedxmlbase/enumutil.lua", "blizzard_sharedxmlbase/localeutil.lua", "blizzard_sharedxmlbase/functionutil.lua", "blizzard_sharedxmlbase/objectupdater.lua", "blizzard_sharedxmlbase/mathutil.lua", "blizzard_sharedxmlbase/exportutil.lua", "blizzard_sharedxmlbase/rectangle.lua", "blizzard_sharedxmlbase/textureutil.lua", "blizzard_sharedxmlbase/addonutil.lua", "blizzard_sharedxmlbase/flags.lua", "blizzard_sharedxmlbase/event.lua", "blizzard_sharedxmlbase/callbackregistry.lua", "blizzard_sharedxmlbase/callbackregistrant.lua", "blizzard_sharedxmlbase/globalcallbackregistry.lua", "blizzard_sharedxmlbase/cvarutil.lua", "blizzard_sharedxmlbase/templateinfocache.lua", "blizzard_sharedxmlbase/frameutil.lua", "blizzard_sharedxmlbase/framefactory.lua", "blizzard_sharedxmlbase/securetypes.lua", "blizzard_sharedxmlbase/proxyutil.lua", "blizzard_sharedxmlbase/pools.lua", "blizzard_sharedxmlbase/buttonstatebehavior.lua", "blizzard_sharedxmlbase/environmentutil.lua", "blizzard_sharedxmlbase/color.lua", "blizzard_sharedxmlbase/colorswatch.lua", "blizzard_sharedxmlbase/framewatcher.lua", "blizzard_sharedxmlbase/taggableobject.lua", "blizzard_sharedxmlbase/timedcallback.lua", "blizzard_sharedxmlbase/regionlayoutmanager.lua", "blizzard_sharedxmlbase/modelsceneutil.lua", "blizzard_sharedxmlbase/anchorutil.lua", "blizzard_sharedxmlbase/curveconstants.lua", "blizzard_sharedxmlbase/timerutil.lua", "blizzard_colors/shared/colorconstants.lua", "blizzard_colors/shared/materialcolors.lua", "blizzard_colors/mainline/colorconstants.lua", "blizzard_colors/mainline/colormanager.lua", "blizzard_framexmlbase/icondataprovider.lua", "blizzard_framexmlbase/mainline/icondataprovideroverrides.lua", "blizzard_framexmlbase/animatedstatusbar.lua", "blizzard_framexmlbase/gradualanimatedstatusbar.lua", "blizzard_framexmlbase/powerdependencyline.lua", "blizzard_framexmlbase/flowcontainer.lua", "blizzard_framexmlbase/playermovementframefader.lua", "blizzard_framexmlbase/shared/constants.lua", "blizzard_framexmlbase/constants.lua", "blizzard_framexmlbase/mainline/localization.lua", "blizzard_sharedxml/shared/localizationmachinery.lua", "blizzard_sharedxml/sharedconstants.lua", "blizzard_sharedxml/colorutil.lua", "blizzard_sharedxml/addonutil.lua", "blizzard_sharedxml/classcolors.lua", "blizzard_sharedxml/sharedcolorconstants.lua", "blizzard_sharedxml/linkutil.lua", "blizzard_sharedxml/interfaceutil.lua", "blizzard_sharedxml/unitutil.lua", "blizzard_sharedxml/accountutil.lua", "blizzard_sharedxml/gamerulesutil.lua", "blizzard_sharedxml/mainline/gamerulesutil.lua", "blizzard_sharedxml/formattingutil.lua", "blizzard_sharedxml/tabgroup.lua", "blizzard_sharedxml/smoothstatusbar.lua", "blizzard_sharedxml/predictedsetting.lua", "blizzard_sharedxml/secureutil.lua", "blizzard_sharedxml/timeutil.lua", "blizzard_sharedxml/benchmarkutil.lua", "blizzard_sharedxml/mainline/nineslicelayouts.lua", "blizzard_sharedxml/nineslice.lua", "blizzard_sharedxml/easingutil.lua", "blizzard_sharedxml/bindingutil.lua", "blizzard_sharedxml/inpututil.lua", "blizzard_sharedxml/eventutil.lua", "blizzard_sharedxml/regionutil.lua", "blizzard_sharedxml/sortutil.lua", "blizzard_sharedxml/gridlayoututil.lua", "blizzard_sharedxml/scriptanimationutil.lua", "blizzard_sharedxml/stringutil.lua", "blizzard_sharedxml/typeutil.lua", "blizzard_sharedxml/circularbuffer.lua", "blizzard_sharedxml/fontableframemixin.lua", "blizzard_sharedxml/spline.lua", "blizzard_sharedxml/layoutframe.lua", "blizzard_sharedxml/managedlayoutframe.lua", "blizzard_sharedxml/spacetofitlayoutframe.lua", "blizzard_sharedxml/scaletofitframe.lua", "blizzard_sharedxml/bulletpoint.lua", "blizzard_sharedxml/keycommand.lua", "blizzard_sharedxml/pixelutilsecure.lua", "blizzard_sharedxml/pixelutil.lua", "blizzard_sharedxml/tablebuilder.lua", "blizzard_sharedxml/shared/vaserrorlookup.lua", "blizzard_sharedxml/selectablebutton.lua", "blizzard_sharedxml/buttongroup.lua", "blizzard_sharedxml/shared/button/uibuttontemplate.lua", "blizzard_sharedxml/shared/button/threeslicebuttontemplate.lua", "blizzard_sharedxml/shared/button/iconbuttontemplate.lua", "blizzard_sharedxml/shared/frame/eventframe.lua", "blizzard_sharedxml/shared/frame/eventbutton.lua", "blizzard_sharedxml/shared/frame/eventscrollframe.lua", "blizzard_sharedxml/shared/frame/eventeditbox.lua", "blizzard_sharedxml/shared/frametemplate/ringedframetemplate.lua", "blizzard_sharedxml/scriptedanimations/scriptedanimationeffects.lua", "blizzard_sharedxml/scriptedanimations/scriptanimatedmodelsceneactor.lua", "blizzard_sharedxml/scriptedanimations/scriptanimatedeffectcontroller.lua", "blizzard_sharedxml/scriptedanimations/scriptanimatedmodelscene.lua", "blizzard_sharedxml/dataprovider.lua", "blizzard_sharedxml/indexrangedataprovider.lua", "blizzard_sharedxml/treelistdataprovider.lua", "blizzard_sharedxml/interpolator.lua", "blizzard_sharedxml/sequencer.lua", "blizzard_sharedxml/shared/slider/minimalslider.lua", "blizzard_sharedxml/shared/scroll/scrollutil.lua", "blizzard_sharedxml/shared/scroll/scrollcontroller.lua", "blizzard_sharedxml/shared/scroll/scrollboxpadding.lua", "blizzard_sharedxml/shared/scroll/scrollboxviewutil.lua", "blizzard_sharedxml/shared/scroll/scrollboxstride.lua", "blizzard_sharedxml/shared/scroll/scrollboxview.lua", "blizzard_sharedxml/shared/scroll/scrollboxlistview.lua", "blizzard_sharedxml/shared/scroll/scrollboxlinearview.lua", "blizzard_sharedxml/shared/scroll/scrollboxbiaxalview.lua", "blizzard_sharedxml/shared/scroll/scrollboxtreeview.lua", "blizzard_sharedxml/shared/scroll/scrollboxsequenceview.lua", "blizzard_sharedxml/shared/scroll/scrollboxgridview.lua", "blizzard_sharedxml/shared/scroll/scrollbox.lua", "blizzard_sharedxml/shared/scroll/scrollbar.lua", "blizzard_sharedxml/shared/scroll/scrolltemplates.lua", "blizzard_sharedxml/shared/scroll/trimscrollbar.lua", "blizzard_sharedxml/mainline/scroll/oribosscrollbar.lua", "blizzard_sharedxml/shared/scroll/minimalscrollbar.lua", "blizzard_sharedxml/shared/buttontray/buttontrayutil.lua", "blizzard_sharedxml/shared/buttontray/buttontray.lua", "blizzard_sharedxml/dump.lua", "blizzard_sharedxml/mixinutil.lua", "blizzard_sharedxml/debugbarmanager.lua", "blizzard_sharedxml/scrollabletabscontainer.lua", "blizzard_sharedxml/shared/tabsystem/tabsystemtemplates.lua", "blizzard_sharedxml/shared/tabsystem/tabsystemowner.lua", "blizzard_sharedxml/shared/selector/blizzard_selectorui.lua", "blizzard_sharedxml/shared/selector/blizzard_gridselectorui.lua", "blizzard_sharedxml/shared/selector/blizzard_scrollboxselector.lua", "blizzard_sharedxml/helptip.lua", "blizzard_sharedxml/scrollingmessageframe.lua", "blizzard_sharedxml/dropdowntogglebutton.lua", "blizzard_sharedxml/animationtemplates.lua", "blizzard_sharedxml/modelscenetemplates.lua", "blizzard_sharedxml/modelscenecontrolframe.lua", "blizzard_sharedxml/shared/modelscenecameras/cameraregistry.lua", "blizzard_sharedxml/shared/modelscenecameras/camerabasemixin.lua", "blizzard_sharedxml/shared/modelscenecameras/orbitcameramixin.lua", "blizzard_sharedxml/modelscenemixin.lua", "blizzard_sharedxml/modelsceneactormixin.lua", "blizzard_sharedxml/sharedtooltiptemplates.lua", "blizzard_sharedxml/loopingsoundeffect.lua", "blizzard_sharedxml/mainline/soundkitconstants.lua", "blizzard_sharedxml/propertybindingmixin.lua", "blizzard_sharedxml/propertybutton.lua", "blizzard_sharedxml/propertyfontstring.lua", "blizzard_sharedxml/propertyslider.lua", "blizzard_sharedxml/pingabletype.lua", "blizzard_sharedxml/blizzard_radialwheel.lua", "blizzard_sharedxml/shared/loadsystem/loadsystemtemplates.lua", "blizzard_sharedxml/mainline/scrolldefine.lua", "blizzard_sharedxml/securescrolltemplates.lua", "blizzard_sharedxml/secureuipaneltemplates.lua", "blizzard_sharedxml/spinner.lua", "blizzard_sharedxml/mainline/shareduipaneltemplates.lua", "blizzard_sharedxml/portraitframe.lua", "blizzard_sharedxml/mainline/sharedcollectionutil.lua", "blizzard_sharedxml/mainline/sharedcollectiontemplates.lua", "blizzard_sharedxml/custombindingbuttonmixin.lua", "blizzard_sharedxml/shared/tabs/minimaltab.lua", "blizzard_sharedxml/shared/button/uipanelbuttontemplates.lua", "blizzard_sharedxml/shared/dialog/dialogtemplates.lua", "blizzard_sharedxml/dialogutil.lua", "blizzard_sharedxml/shared/inputbox/inputboxtemplates.lua", "blizzard_sharedxml/sharedbasiccontrols.lua", "blizzard_sharedxml/mainline/uidropdownmenu.lua", "blizzard_sharedxml/mainline/uidropdownmenutemplates.lua", "blizzard_sharedxml/shared/frame/mainmenuframetemplates.lua", "blizzard_sharedxml/mainline/sound.lua", "blizzard_sharedxml/mainline/modelframes.lua", "blizzard_sharedxml/mainline/modelframemixin.lua", "blizzard_sharedxml/mainline/modelcontrolbuttonmixin.lua", "blizzard_sharedxml/modelpreviewframe.lua", "blizzard_sharedxml/charactermodelframemixin.lua", "blizzard_sharedxml/toolwindowownermixin.lua", "blizzard_sharedxml/alertframeintrinsic.lua", "blizzard_sharedxml/mainline/majorfactionrenownsharedtemplates.lua", "blizzard_sharedxml/hybridscrollframe.lua", "blizzard_sharedxml/shared/localization.lua", "blizzard_sharedxml/listtemplates.lua", "blizzard_sharedxml/moneyformatter.lua", "blizzard_sharedxml/marchingants.lua", "blizzard_sharedxml/backdrop.lua", "blizzard_sharedxml/newfeaturelabel.lua", "blizzard_sharedxmlgame/shared/localization.lua", "blizzard_sharedxmlgame/mainline/localization.lua", "blizzard_sharedxmlgame/tooltip/tooltiputil.lua", "blizzard_sharedxmlgame/tooltip/tooltipdatahandler.lua", "blizzard_sharedxmlgame/tooltip/tooltipdatarules.lua", "blizzard_sharedxmlgame/tooltip/tooltipcomparisonmanager.lua", "blizzard_sharedxmlgame/staticmodelinfo.lua", "blizzard_sharedxmlgame/dressupmodelframemixin.lua", "blizzard_sharedxmlgame/mainline/lootspecialization.lua", "blizzard_sharedxmlgame/compactunitframesconstants.lua", "blizzard_poibutton/poibuttonhighlightmanager.lua", "blizzard_poibutton/poibuttonutil.lua", "blizzard_poibutton/poibutton.lua", "blizzard_poibutton/poibuttonowner.lua", "blizzard_gametooltip/healthbar.lua", "blizzard_gametooltip/shared/gametooltipconstants.lua", "blizzard_gametooltip/mainline/gametooltip.lua", "blizzard_mapcanvas/mapcanvas_dataproviderbase.lua", "blizzard_mapcanvas/mapcanvas_pinframelevelsmanager.lua", "blizzard_mapcanvas/mapcanvas_scrollcontainermixin.lua", "blizzard_objectivetracker/blizzard_objectivetrackermanager.lua", "blizzard_objectivetracker/blizzard_objectivetrackershared.lua", "blizzard_objectivetracker/blizzard_objectivetrackerblock.lua", "blizzard_objectivetracker/blizzard_objectivetrackermodule.lua", "blizzard_objectivetracker/blizzard_objectivetrackercontainer.lua", "blizzard_objectivetracker/blizzard_objectivetrackeranimtemplates.lua", "blizzard_objectivetracker/blizzard_objectivetrackerquestpoiblock.lua", "blizzard_objectivetracker/blizzard_achievementobjectivetracker.lua", "blizzard_objectivetracker/blizzard_monthlyactivitiesobjectivetracker.lua", "blizzard_objectivetracker/blizzard_professionsrecipetracker.lua", "blizzard_objectivetracker/blizzard_scenarioobjectivetracker.lua", "blizzard_objectivetracker/blizzard_autoquestpopuptracker.lua", "blizzard_objectivetracker/blizzard_questobjectivetracker.lua", "blizzard_objectivetracker/blizzard_campaignquestobjectivetracker.lua", "blizzard_objectivetracker/blizzard_bonusobjectivetracker.lua", "blizzard_objectivetracker/blizzard_adventureobjectivetracker.lua", "blizzard_objectivetracker/blizzard_objectivetrackeruiwidgetcontainer.lua", "blizzard_objectivetracker/blizzard_worldquestobjectivetracker.lua", "blizzard_objectivetracker/blizzard_initiativetasksobjectivetracker.lua", "blizzard_objectivetracker/blizzard_objectivetracker.lua", "blizzard_accessibilitytemplates/mainline/accessibilitytemplates.lua", "blizzard_accessibilitytemplates/questtextcontrast.lua", "blizzard_accessibilitytemplates/textsizemanager.lua", "blizzard_accessibilitytemplates/textsizemanagerglue.lua", "blizzard_accessibilitytemplates/textsizemanagergame.lua", "blizzard_accessibilitytemplates/userscaledelementtemplates.lua", "blizzard_accountstore/blizzard_accountstoreutil.lua", "blizzard_accountstore/blizzard_accountstorecategorylist.lua", "blizzard_accountstore/blizzard_accountstorecardtemplates.lua", "blizzard_accountstore/blizzard_accountstoreitemrack.lua", "blizzard_accountstore/blizzard_accountstoreitemdisplay.lua", "blizzard_accountstore/blizzard_accountstore.lua", "blizzard_actionbar/shared/actionbuttonutil.lua", "blizzard_actionbar/mainline/actionbuttonutiloverrides.lua", "blizzard_actionbar/shared/actionbuttonspellalerts.lua", "blizzard_actionbar/mainline/assistedcombatmanager.lua", "blizzard_actionbar/shared/statustrackingbar.lua", "blizzard_actionbar/shared/expbar.lua", "blizzard_actionbar/mainline/expbaroverrides.lua", "blizzard_actionbar/shared/reputationbar.lua", "blizzard_actionbar/mainline/reputationbaroverrides.lua", "blizzard_actionbar/mainline/azeritebar.lua", "blizzard_actionbar/mainline/artifactbar.lua", "blizzard_actionbar/mainline/honorbar.lua", "blizzard_actionbar/mainline/housefavorbar.lua", "blizzard_actionbar/shared/actionbutton.lua", "blizzard_actionbar/mainline/actionbuttonoverrides.lua", "blizzard_actionbar/shared/actionbar.lua", "blizzard_actionbar/shared/multiactionbars.lua", "blizzard_actionbar/shared/mainactionbar.lua", "blizzard_actionbar/mainline/mainactionbaroverrides.lua", "blizzard_actionbar/shared/vehicleleavebutton.lua", "blizzard_actionbar/shared/statustrackingmanager.lua", "blizzard_actionbar/mainline/statustrackingmanageroverrides.lua", "blizzard_actionbar/shared/stancebar.lua", "blizzard_actionbar/shared/extraactionbar.lua", "blizzard_actionbar/shared/possessactionbar.lua", "blizzard_actionbar/shared/petactionbar.lua", "blizzard_actionbar/shared/spellflyout.lua", "blizzard_actionbar/shared/localization.lua", "blizzard_actionbar/wowlabs/customactionbaroverlays.lua", "blizzard_actionstatus/mainline/actionstatus.lua", "blizzard_addfriend/addfriendtemplates.lua", "blizzard_addonlist/addonlist.lua", "blizzard_addonlist/localization.lua", "blizzard_arrowcalloutframe/arrowcalloutframe.lua", "blizzard_auracontainer/blizzard_auracontainershared.lua", "blizzard_auracontainer/blizzard_auracontainerutil.lua", "blizzard_auracontainer/blizzard_auracontainer.lua", "blizzard_auracontainer/blizzard_auracontainersources.lua", "blizzard_auracontainer/blizzard_auracontainergroups.lua", "blizzard_auracontainer/blizzard_auracontainerframeproviders.lua", "blizzard_auracontainer/blizzard_auracontainerslots.lua", "blizzard_auracontainer/blizzard_auracontainerenchantments.lua", "blizzard_auracontainer/blizzard_auracontainerflowlayout.lua", "blizzard_auracontainer/blizzard_managedauracontainer.lua", "blizzard_auracontainer/blizzard_aurabutton.lua", "blizzard_auracontainer/blizzard_customauracontainer.lua", "blizzard_auracontainer/blizzard_customaurabutton.lua", "blizzard_auracontainer/blizzard_auracontainerinbound.lua", "blizzard_bnet/mainline/bnet.lua", "blizzard_bnet/bnetshared.lua", "blizzard_buffframe/buffframe.lua", "blizzard_buffframe/externaldefensivesframe.lua", "blizzard_catalogshop/dialogpopup.lua", "blizzard_catalogshop/blizzard_catalogshop_elements.lua", "blizzard_catalogshop/blizzard_catalogshop_productcards.lua", "blizzard_catalogshop/blizzard_catalogshop_header.lua", "blizzard_catalogshop/blizzard_catalogshop_products.lua", "blizzard_catalogshop/blizzard_catalogshop_details.lua", "blizzard_catalogshop/blizzard_catalogshop_model.lua", "blizzard_catalogshop/blizzard_catalogshop.lua", "blizzard_catalogshop/blizzard_catalogshop_inbound.lua", "blizzard_catalogshop/blizzard_catalogshop_outbound.lua", "blizzard_catalogshop/blizzard_catalogshop_unsecure.lua", "blizzard_catalogshop/blizzard_catalogshop_errorlookup.lua", "blizzard_catalogshoprefundflow/blizzard_catalogshoprefundflow_elements.lua", "blizzard_catalogshoprefundflow/blizzard_catalogshoprefundflow.lua", "blizzard_catalogshoprefundflow/blizzard_catalogshoprefundflow_inbound.lua", "blizzard_catalogshoprefundflow/blizzard_catalogshoprefundflow_outbound.lua", "blizzard_catalogshoptopupflow/blizzard_catalogshoptopupflow_elements.lua", "blizzard_catalogshoptopupflow/blizzard_catalogshoptopupflow.lua", "blizzard_catalogshoptopupflow/blizzard_catalogshoptopupflow_inbound.lua", "blizzard_channels/voiceutils.lua", "blizzard_channels/channelframe.lua", "blizzard_channels/createchannelpopup.lua", "blizzard_channels/voiceactivitymanager.lua", "blizzard_channels/voicechatprompt.lua", "blizzard_channels/channellist.lua", "blizzard_channels/channelroster.lua", "blizzard_charactercreate/blizzard_charactercreate.lua", "blizzard_chatframe/shared/voicechatdots.lua", "blizzard_chatframe/shared/voicechattranscriptionbutton.lua", "blizzard_chatframe/mainline/voicechatheadsetbutton.lua", "blizzard_chatframe/mainline/battlegroundchatfilters.lua", "blizzard_chatframe/shared/voicechattranscriptionframe.lua", "blizzard_chatframe/mainline/texttospeechframeconstants.lua", "blizzard_chatframe/shared/texttospeechcommands.lua", "blizzard_chatframe/shared/texttospeechframe.lua", "blizzard_chatframe/shared/texttospeech.lua", "blizzard_chatframe/mainline/chatconfigframe.lua", "blizzard_chatframe/shared/classtalenthelper.lua", "blizzard_chatframe/mainline/localization.lua", "blizzard_chatframebase/shared/historykeeper.lua", "blizzard_chatframebase/shared/slashcommandsregistry.lua", "blizzard_chatframebase/shared/slashcommands.lua", "blizzard_chatframebase/shared/chatframeconstants.lua", "blizzard_chatframebase/shared/chattypeinfoconstants.lua", "blizzard_chatframebase/shared/castrandommanager.lua", "blizzard_chatframebase/shared/castsequencemanager.lua", "blizzard_chatframebase/shared/chatframeutil.lua", "blizzard_chatframebase/shared/chatframefilterssecure.lua", "blizzard_chatframebase/shared/chatframefilters.lua", "blizzard_chatframebase/shared/messageframescrollbutton.lua", "blizzard_chatframebase/mainline/chatemoteconstants.lua", "blizzard_chatframebase/mainline/chattypeinfoconstantsoverride.lua", "blizzard_chatframebase/mainline/slashcommandsoverrides.lua", "blizzard_chatframebase/shared/chattypeinfocolors.lua", "blizzard_chatframebase/shared/chatframeeditbox.lua", "blizzard_chatframebase/shared/chatframe.lua", "blizzard_chatframebase/mainline/chatframeeditboxoverrides.lua", "blizzard_chatframebase/mainline/chatframeutiloverrides.lua", "blizzard_chatframebase/mainline/chatframeoverrides.lua", "blizzard_chatframebase/mainline/chatframemenubutton.lua", "blizzard_chatframebase/shared/chatalertframemixin.lua", "blizzard_chatframebase/mainline/channelframebuttonmixin.lua", "blizzard_chatframebase/shared/floatingchatframe.lua", "blizzard_chatframebase/mainline/floatingchatframe.lua", "blizzard_chatframebase/shared/macroexecutionmanager.lua", "blizzard_chatframebase/shared/chatframesetup.lua", "blizzard_chatframebase/mainline/chatalertframemixin.lua", "blizzard_classtrial/blizzard_classtrial.lua", "blizzard_classtrialsecure/blizzard_classtrialsecure.lua", "blizzard_clientscenevismanager/blizzard_clientscenevismanager.lua", "blizzard_colorpickerframe/shared/colorpickerframe.lua", "blizzard_colorpickerframe/mainline/colorpickerframe.lua", "blizzard_combataudioalerts/blizzard_combataudioalertmanager.lua", "blizzard_communities/communitieslanguage.lua", "blizzard_communities/clubfinder.lua", "blizzard_communities/communitieserrors.lua", "blizzard_communities/communitieshyperlink.lua", "blizzard_communities/mainline/communitiesframe_bootstrap.lua", "blizzard_communities/mainline/guildinfo.lua", "blizzard_communities/localization.lua", "blizzard_communities/communitiesavatarpickerdialog.lua", "blizzard_communities/communitiesframe.lua", "blizzard_communities/communitiessettings.lua", "blizzard_communities/communitiesticketmanagerdialog.lua", "blizzard_communities/clubfinderapplicantlist.lua", "blizzard_communities/communitiesstreams.lua", "blizzard_communities/communitiescalendar.lua", "blizzard_communities/communitieschatframe.lua", "blizzard_communities/communitiestabs.lua", "blizzard_communities/guildrewards.lua", "blizzard_communities/guildroster.lua", "blizzard_communities/communitiesinvitationframe.lua", "blizzard_communities/communitieslist.lua", "blizzard_communities/communitiesmemberlist.lua", "blizzard_communitiessecure/communitiesadddialogoutbound.lua", "blizzard_communitiessecure/communitiesadddialog.lua", "blizzard_compactraidframes/blizzard_compactraidframereservationmanager.lua", "blizzard_compactraidframes/blizzard_compactraidframecontainer.lua", "blizzard_compactraidframes/mainline/blizzard_compactraidframemanager.lua", "blizzard_compactraidframes/localization.lua", "blizzard_console/blizzard_console_autocomplete.lua", "blizzard_console/blizzard_console.lua", "blizzard_cooldownviewer/cooldownviewersettingsconstants.lua", "blizzard_cooldownviewer/cooldownviewerutil.lua", "blizzard_cooldownviewer/cooldownviewersecure.lua", "blizzard_cooldownviewer/cooldownviewervisualalerttarget.lua", "blizzard_cooldownviewer/cooldownviewersoundalertdata.lua", "blizzard_cooldownviewer/cooldownvieweralert.lua", "blizzard_cooldownviewer/cooldownviewereditalertbase.lua", "blizzard_cooldownviewer/cooldownviewersettingsalerts.lua", "blizzard_cooldownviewer/cooldownviewersettingsdatastoreserialization.lua", "blizzard_cooldownviewer/cooldownviewersettingslayoutmanager.lua", "blizzard_cooldownviewer/cooldownviewersettingsdataprovider.lua", "blizzard_cooldownviewer/cooldownvieweritemdata.lua", "blizzard_cooldownviewer/cooldownviewersettingsdialogs.lua", "blizzard_cooldownviewer/cooldownviewerdraggeditembase.lua", "blizzard_cooldownviewer/groupbufffilter.lua", "blizzard_cooldownviewer/cooldownviewersettings.lua", "blizzard_cooldownviewer/cooldownviewer.lua", "blizzard_cooldownviewer/slashcommandregistration.lua", "blizzard_covenanttoasts/blizzard_covenanttoasts.lua", "blizzard_covenanttoasts/blizzard_covenantchoicetoast.lua", "blizzard_covenanttoasts/blizzard_covenantrenowntoast.lua", "blizzard_delvescompanionconfiguration/blizzard_delvescompanionconfiguration.lua", "blizzard_delvescompanionconfiguration/blizzard_delvescompanionabilitylist.lua", "blizzard_delvestoast/blizzard_delvestoast.lua", "blizzard_deprecated_arenaui/deprecated_arenaui.lua", "blizzard_durabilityframe/durabilityframe.lua", "blizzard_editmode/shared/editmodelayoutmanagerutil.lua", "blizzard_editmode/shared/editmodepresetlayoutsystemutils.lua", "blizzard_editmode/[game]/editmodepresetlayoutconstants.lua", "blizzard_editmode/mainline/editmodepresetlayouts.lua", "blizzard_editmode/shared/editmodepresetlayoutsmanager.lua", "blizzard_editmode/shared/editmodesettingdisplayinfo.lua", "blizzard_editmode/shared/editmodeutil.lua", "blizzard_editmode/shared/editmodetemplates.lua", "blizzard_editmode/shared/editmodesystemtemplates.lua", "blizzard_editmode/shared/editmodedialogs.lua", "blizzard_editmode/shared/editmodemanager.lua", "blizzard_editmode/shared/editmodemanageroverrides.lua", "blizzard_editmode/mainline/editmodemanageroverrides.lua", "blizzard_encountertimeline/encountertimelineconstants.lua", "blizzard_encountertimeline/encountertimelineutil.lua", "blizzard_encountertimeline/encountertimelinescriptedanimationutil.lua", "blizzard_encountertimeline/encountertimelinesettings.lua", "blizzard_encountertimeline/encountertimelineeventframe.lua", "blizzard_encountertimeline/encountertimelineframemanager.lua", "blizzard_encountertimeline/encountertimelinedataprovider.lua", "blizzard_encountertimeline/encountertimelinetemplates.lua", "blizzard_encountertimeline/encountertimelineview.lua", "blizzard_encountertimeline/encountertimelinetracklayout.lua", "blizzard_encountertimeline/encountertimelinetrackevent.lua", "blizzard_encountertimeline/encountertimelinetrackview.lua", "blizzard_encountertimeline/encountertimelinetimerevent.lua", "blizzard_encountertimeline/encountertimelinetimerview.lua", "blizzard_encountertimeline/encountertimeline.lua", "blizzard_endofmatchui/blizzard_endofmatchui.lua", "blizzard_expansionlandingpage/blizzard_midnightlandingpage.lua", "blizzard_expansionlandingpage/blizzard_expansionlandingpage.lua", "blizzard_framexml/shared/localization.lua", "blizzard_framexml/achievementdisplayframe.lua", "blizzard_framexml/rewardtracktemplates.lua", "blizzard_framexml/itemdisplay.lua", "blizzard_framexml/custombindingmanager.lua", "blizzard_framexml/custombindinghandler.lua", "blizzard_framexml/mainline/tutorialframe.lua", "blizzard_framexml/securetemplates.lua", "blizzard_framexml/questnpcmodelframemixin.lua", "blizzard_framexml/tabardmodelframemixin.lua", "blizzard_framexml/wardrobecustomsets.lua", "blizzard_framexml/mainline/navigationbar.lua", "blizzard_framexml/deprecatedtemplates.lua", "blizzard_framexml/mainline/alertframes.lua", "blizzard_framexml/mainline/alertframesystems.lua", "blizzard_framexml/mainline/coinpickupframe.lua", "blizzard_framexml/mainline/stacksplitframe.lua", "blizzard_framexml/mainline/zonetext.lua", "blizzard_framexml/pvpuitemplates.lua", "blizzard_framexml/pvphonorsystem.lua", "blizzard_framexml/guildutil.lua", "blizzard_framexml/instancedifficulty.lua", "blizzard_framexml/equipmentflyout.lua", "blizzard_framexml/shared/lowhealthframe.lua", "blizzard_framexml/mainline/combatfeedback.lua", "blizzard_framexml/mainline/readycheck.lua", "blizzard_framexml/mainline/instanceabandon.lua", "blizzard_framexml/shared/cinematicframe.lua", "blizzard_framexml/mainline/talentframebase.lua", "blizzard_framexml/movieframe.lua", "blizzard_framexml/bossbannertoast.lua", "blizzard_framexml/topbannermanager.lua", "blizzard_framexml/eventtoastmanager.lua", "blizzard_framexml/mainline/equipmentmanager.lua", "blizzard_framexml/shared/equipmentmanager.lua", "blizzard_framexml/mainline/rolepoll.lua", "blizzard_framexml/spellactivationoverlay.lua", "blizzard_framexml/guildinviteframe.lua", "blizzard_framexml/ghostframe.lua", "blizzard_framexml/mainline/streamingframe.lua", "blizzard_framexml/iconintroanimation.lua", "blizzard_framexml/timer.lua", "blizzard_framexml/destinyframe.lua", "blizzard_framexml/sharedpetbattletemplates.lua", "blizzard_framexml/mainline/loothistory.lua", "blizzard_framexml/floatingpetbattletooltip.lua", "blizzard_framexml/battlepettooltip.lua", "blizzard_framexml/lossofcontrolframe.lua", "blizzard_framexml/artifacttoasts.lua", "blizzard_framexml/azeriteitemtoasts.lua", "blizzard_framexml/azeriteislandstoast.lua", "blizzard_framexml/azeriteempowereditemdatasource.lua", "blizzard_framexml/questsession.lua", "blizzard_framexml/talkingheadui.lua", "blizzard_framexml/motionsickness.lua", "blizzard_framexml/archaeologyprogressbar.lua", "blizzard_framexml/mainline/localization.lua", "blizzard_framexmlutil/arenautil.lua", "blizzard_framexmlutil/partyutil.lua", "blizzard_framexmlutil/mainline/questutils.lua", "blizzard_framexmlutil/achievementutil.lua", "blizzard_framexmlutil/mainline/maputil.lua", "blizzard_framexmlutil/azeriteutil.lua", "blizzard_framexmlutil/azeriteessenceutil.lua", "blizzard_framexmlutil/aurautil.lua", "blizzard_framexmlutil/mainline/aurautil.lua", "blizzard_framexmlutil/editmodeauradataprovider.lua", "blizzard_framexmlutil/gametimeutil.lua", "blizzard_framexmlutil/calendarutil.lua", "blizzard_framexmlutil/communitiesutil.lua", "blizzard_framexmlutil/runeforgeutil.lua", "blizzard_framexmlutil/itemutil.lua", "blizzard_framexmlutil/pvputil.lua", "blizzard_framexmlutil/animationsystem.lua", "blizzard_framexmlutil/currencycontainer.lua", "blizzard_framexmlutil/mainline/difficultyutil_base.lua", "blizzard_framexmlutil/difficultyutil_shared.lua", "blizzard_framexmlutil/mainline/difficultyutil.lua", "blizzard_framexmlutil/renownrewardutil.lua", "blizzard_framexmlutil/titleutil.lua", "blizzard_framexmlutil/adventureguideutil.lua", "blizzard_framexmlutil/professionsutil.lua", "blizzard_framexmlutil/campaignutil.lua", "blizzard_framexmlutil/collectionsutil.lua", "blizzard_framexmlutil/currencyutil.lua", "blizzard_framexmlutil/mainline/rafutil.lua", "blizzard_framexmlutil/mainline/playerspellsutil.lua", "blizzard_framexmlutil/mainline/expansionutil.lua", "blizzard_framexmlutil/mainline/blizzard_questsupertracking.lua", "blizzard_framexmlutil/fadingframe.lua", "blizzard_framexmlutil/cooldown.lua", "blizzard_framexmlutil/dragonridingutil.lua", "blizzard_framexmlutil/mainline/minimaputil.lua", "blizzard_framexmlutil/areapoiutil.lua", "blizzard_framexmlutil/mainline/reputationutil.lua", "blizzard_framexmlutil/mainline/traitutil.lua", "blizzard_framexmlutil/localization.lua", "blizzard_framerateframe/mainline/framerateframe.lua", "blizzard_friendsframe/mainline/friendslistconstants.lua", "blizzard_friendsframe/mainline/friendslistutil.lua", "blizzard_friendsframe/mainline/friendsfriendsframe.lua", "blizzard_friendsframe/mainline/friendsframe.lua", "blizzard_friendsframe/mainline/friendrequestslisttemplates.lua", "blizzard_friendsframe/mainline/friendslisttemplates.lua", "blizzard_friendsframe/mainline/localization.lua", "blizzard_fullscreenbrowser/blizzard_fullscreenbrowserspinner.lua", "blizzard_gamemenu/shared/gamemenuframe.lua", "blizzard_gamemenu/shared/localization.lua", "blizzard_groupfinder/mainline/queueupdater.lua", "blizzard_groupfinder/mainline/pveframe.lua", "blizzard_groupfinder/shared/lfgframe.lua", "blizzard_groupfinder/mainline/lfdframe.lua", "blizzard_groupfinder/shared/lfgreadycheck.lua", "blizzard_groupfinder/shared/raidfinder.lua", "blizzard_groupfinder/mainline/lfglist.lua", "blizzard_groupfinder/mainline/pvppopup.lua", "blizzard_groupfinder/mainline/pvphelper.lua", "blizzard_groupfinder/shared/scenariofinder_shared.lua", "blizzard_groupfinder/mainline/scenariofinder.lua", "blizzard_guildrename/blizzard_guildrename.lua", "blizzard_helpframe/helpframe.lua", "blizzard_helpplate/blizzard_helpplate.lua", "blizzard_housingtemplates/blizzard_housingcatalogutil.lua", "blizzard_housingtemplates/blizzard_housingdata.lua", "blizzard_housingtemplates/blizzard_housingcatalogentry.lua", "blizzard_housingtemplates/blizzard_housingmarketproductdisplay.lua", "blizzard_housingtemplates/blizzard_housingcatalogcategories.lua", "blizzard_housingtemplates/blizzard_housingcatalogfilters.lua", "blizzard_housingtemplates/blizzard_housingcatalogtemplates.lua", "blizzard_housingtemplates/blizzard_housingactionbutton.lua", "blizzard_housingtemplates/blizzard_housingtopbanner.lua", "blizzard_itembeltframe/itembeltframe.lua", "blizzard_itembutton/shared/itembuttontemplate.lua", "blizzard_loginwarningdialogs/localization.lua", "blizzard_loginwarningdialogs/blizzard_loginwarningdialogs.lua", "blizzard_mailframe/mailframe.lua", "blizzard_mailframe/localization.lua", "blizzard_mainmenubarbagbuttons/shared/mainmenubarbagmanager.lua", "blizzard_mainmenubarbagbuttons/mainline/mainmenubarbagbuttons.lua", "blizzard_mainmenubarbagbuttons/shared/bagsbar.lua", "blizzard_majorfactions/blizzard_majorfactionunlocktoast.lua", "blizzard_majorfactions/blizzard_majorfactionrenowntoast.lua", "blizzard_majorfactions/localization.lua", "blizzard_menu/menuconstants.lua", "blizzard_menu/mainline/menuconstants.lua", "blizzard_menu/menuvariants.lua", "blizzard_menu/mainline/menuvariants.lua", "blizzard_menu/compositor.lua", "blizzard_menu/menu.lua", "blizzard_menu/dropdownbutton.lua", "blizzard_menu/menutemplates.lua", "blizzard_menu/mainline/menutemplates.lua", "blizzard_menu/menuutil.lua", "blizzard_micromenu/shared/micromenuutil.lua", "blizzard_micromenu/mainline/mainmenubarmicrobuttons.lua", "blizzard_micromenu/shared/micromenucontainer.lua", "blizzard_micromenu/mainline/micromenucontaineroverrides.lua", "blizzard_minimap/mainline/minimap.lua", "blizzard_minimap/mainline/gametime.lua", "blizzard_minimap/mainline/addoncompartment.lua", "blizzard_mirrortimer/mainline/mirrortimer.lua", "blizzard_nameplates/blizzard_nameplateconstants.lua", "blizzard_nameplates/blizzard_nameplateframeoptions.lua", "blizzard_nameplates/blizzard_nameplatecomponent.lua", "blizzard_nameplates/blizzard_nameplateauras.lua", "blizzard_nameplates/blizzard_nameplatehealthbar.lua", "blizzard_nameplates/blizzard_nameplatecastingbar.lua", "blizzard_nameplates/blizzard_nameplateclassificationframe.lua", "blizzard_nameplates/blizzard_nameplateraidtarget.lua", "blizzard_nameplates/blizzard_nameplateunitframe.lua", "blizzard_nameplates/blizzard_nameplatebase.lua", "blizzard_nameplates/blizzard_nameplates.lua", "blizzard_nameplates/mainline/blizzard_classnameplatebar.lua", "blizzard_nameplates/mainline/blizzard_classnameplatealternatepowerbarbase.lua", "blizzard_nameplates/mainline/blizzard_classnameplatebar_paladin.lua", "blizzard_nameplates/mainline/blizzard_classnameplatebar_deathknight.lua", "blizzard_nameplates/mainline/blizzard_classnameplatebar_dracthyr.lua", "blizzard_nameplates/mainline/blizzard_classnameplatebar_rogue.lua", "blizzard_nameplates/mainline/blizzard_classnameplatebar_druid.lua", "blizzard_nameplates/mainline/blizzard_classnameplatebar_mage.lua", "blizzard_nameplates/mainline/blizzard_classnameplatebar_monk.lua", "blizzard_nameplates/mainline/blizzard_classnameplatebar_warlock.lua", "blizzard_nameplates/wowhack/blizzard_classnameplatebar_alternatepower.lua", "blizzard_overrideactionbar/overrideactionbar.lua", "blizzard_pvpmatch/pvpmatchutil.lua", "blizzard_pvpmatch/pvpmatchresults.lua", "blizzard_pvpmatch/pvpmatchscoreboard.lua", "blizzard_personalresourcedisplay/alternatepowerbars/demonhunteralternatepower.lua", "blizzard_personalresourcedisplay/alternatepowerbars/evokeralternatepower.lua", "blizzard_personalresourcedisplay/alternatepowerbars/monkalternatepower.lua", "blizzard_personalresourcedisplay/alternatepowerbars/manaalternatepower.lua", "blizzard_personalresourcedisplay/blizzard_personalresourcedisplay.lua", "blizzard_photosharing/blizzard_photosharing.lua", "blizzard_photosharing/blizzard_photosharingbrowser.lua", "blizzard_pingui/blizzard_pingmanager.lua", "blizzard_pingui/blizzard_pingui.lua", "blizzard_pingui/blizzard_pingutil.lua", "blizzard_plunderstormprematchui/blizzard_plunderstormprematchui.lua", "blizzard_privateaurasui/shared/privateaurastooltip.lua", "blizzard_privateaurasui/mainline/privateaurastooltip.lua", "blizzard_privateaurasui/blizzard_privateaurasui.lua", "blizzard_privateaurasui/privateaurainit.lua", "blizzard_questnavigation/supertrackedframe.lua", "blizzard_questtimer/blizzard_questtimer.lua", "blizzard_queuestatusframe/mainline/queuestatusframe.lua", "blizzard_quickjoin/quickjoinsocialview.lua", "blizzard_quickjoin/quickjoin.lua", "blizzard_quickjoin/quickjointoast.lua", "blizzard_raidwarning/raidwarningutil.lua", "blizzard_raidwarning/raidwarning.lua", "blizzard_recruitafriend/recruitafriendsocialview.lua", "blizzard_recruitafriend/recruitafriendframe.lua", "blizzard_reportframe/reportframe.lua", "blizzard_reportframeshared/reportframeshared.lua", "blizzard_scripterrorsframe/blizzard_scripterrorsframe.lua", "blizzard_settingsdefinitions_frame/mainline/gameplaysettingsgroup.lua", "blizzard_settingsdefinitions_frame/mainline/interfaceoverrides.lua", "blizzard_settingsdefinitions_frame/mainline/controlsoverrides.lua", "blizzard_settingsdefinitions_frame/mainline/combatoverrides.lua", "blizzard_settingsdefinitions_frame/mainline/socialoverrides.lua", "blizzard_settingsdefinitions_frame/mainline/colorblindoverrides.lua", "blizzard_settingsdefinitions_frame/mainline/keybindingsoverrides.lua", "blizzard_settingsdefinitions_frame/mainline/accessibilityoverrides.lua", "blizzard_settingsdefinitions_frame/mainline/nameplatesoverrides.lua", "blizzard_settingsdefinitions_frame/interface.lua", "blizzard_settingsdefinitions_frame/combat.lua", "blizzard_settingsdefinitions_frame/actionbars.lua", "blizzard_settingsdefinitions_frame/social.lua", "blizzard_settingsdefinitions_frame/accessibility.lua", "blizzard_settingsdefinitions_frame/combataudioalertconstants.lua", "blizzard_settingsdefinitions_frame/combataudioalertutil.lua", "blizzard_settingsdefinitions_frame/mounts.lua", "blizzard_settingsdefinitions_frame/advancedoptions.lua", "blizzard_settingsdefinitions_frame/nameplates.lua", "blizzard_settingsdefinitions_frame/pingsystem.lua", "blizzard_settings_shared/newdefinitionsframework.lua", "blizzard_settings_shared/mainline/newdefinitions.lua", "blizzard_settings_shared/blizzard_settingsregistrar.lua", "blizzard_settings_shared/blizzard_settings.lua", "blizzard_settings_shared/blizzard_category.lua", "blizzard_settings_shared/blizzard_setting.lua", "blizzard_settings_shared/blizzard_settingspanel.lua", "blizzard_settings_shared/blizzard_dialogs.lua", "blizzard_settings_shared/blizzard_settingslayouts.lua", "blizzard_settings_shared/blizzard_registration.lua", "blizzard_settings_shared/blizzard_settingsinbound.lua", "blizzard_settings_shared/blizzard_deprecated.lua", "blizzard_settings_shared/mainline/graphicsoverrides.lua", "blizzard_settings_shared/mainline/audiooverrides.lua", "blizzard_settings_shared/blizzard_categorylist.lua", "blizzard_settings_shared/blizzard_settingslist.lua", "blizzard_sharedwidgetframes/blizzard_uiwidgetcenterdisplayframe.lua", "blizzard_simplecheckout/blizzard_simplecheckout_inbound.lua", "blizzard_simplecheckout/blizzard_simplecheckout_outbound.lua", "blizzard_simplecheckout/blizzard_simplecheckout.lua", "blizzard_socialui/mainline/socialuitemplates.lua", "blizzard_socialui/mainline/socialui.lua", "blizzard_socialui/mainline/localization.lua", "blizzard_spectateframe/spectateframe.lua", "blizzard_spellpickupindicator/blizzard_spellpickupindicator.lua", "blizzard_splashframe/mainline/splashframe.lua", "blizzard_stableui/blizzard_stableui.lua", "blizzard_subtitles/blizzard_subtitles.lua", "blizzard_tokenui/blizzard_currencytransfer.lua", "blizzard_tokenui/blizzard_tokenui.lua", "blizzard_tokenui/localization.lua", "blizzard_tutorialmanager/blizzard_tutorialqueue.lua", "blizzard_tutorialmanager/blizzard_tutorialquestmanager.lua", "blizzard_tutorialmanager/blizzard_tutorialrangemanager.lua", "blizzard_tutorialmanager/blizzard_tutorialbase.lua", "blizzard_tutorialmanager/blizzard_tutorialhelper.lua", "blizzard_tutorialmanager/blizzard_tutorialmanager.lua", "blizzard_tutorialmanager/blizzard_tutorialmainframe.lua", "blizzard_tutorials/statemachineutil.lua", "blizzard_tutorials/statemachinetutorialutil.lua", "blizzard_tutorials/bagtutorialutil.lua", "blizzard_tutorials/blizzard_tutorials_classes.lua", "blizzard_tutorials/blizzard_tutorials_dracthyr.lua", "blizzard_tutorials/blizzard_tutorials_dragonriding.lua", "blizzard_tutorials/blizzard_tutorials_rpe.lua", "blizzard_tutorials/blizzard_tutorialreagentbag.lua", "blizzard_tutorials/blizzard_tutorials_professions.lua", "blizzard_tutorials/blizzard_tutorials_frame_tutorials.lua", "blizzard_tutorials/blizzard_tutorials_perksprogram.lua", "blizzard_tutorials/blizzard_tutorialsupertrack.lua", "blizzard_tutorials/blizzard_tutorials_managed.lua", "blizzard_tutorials/blizzard_tutorials.lua", "blizzard_uierrorsframe/mainline/uierrorsframe.lua", "blizzard_uiframemanager/blizzard_uiframemanager.lua", "blizzard_uipanels_game/shared/playerinteractionframemanager.lua", "blizzard_uipanels_game/shared/castingbarframetemplates.lua", "blizzard_uipanels_game/shared/castingbarframe.lua", "blizzard_uipanels_game/mainline/dressupframes.lua", "blizzard_uipanels_game/shared/extraabilitycontainer.lua", "blizzard_uipanels_game/mainline/characterframe.lua", "blizzard_uipanels_game/mainline/azeritepaperdollitemoverlay.lua", "blizzard_uipanels_game/mainline/paperdollframe.lua", "blizzard_uipanels_game/mainline/reputationframe.lua", "blizzard_uipanels_game/mainline/friendshipstatusbar.lua", "blizzard_uipanels_game/mainline/questframetemplates.lua", "blizzard_uipanels_game/mainline/questframe.lua", "blizzard_uipanels_game/mainline/questinfo.lua", "blizzard_uipanels_game/mainline/gossipframeapi.lua", "blizzard_uipanels_game/mainline/merchantframe.lua", "blizzard_uipanels_game/mainline/tradeframe.lua", "blizzard_uipanels_game/mainline/containerframe.lua", "blizzard_uipanels_game/mainline/scrollingflatpanel.lua", "blizzard_uipanels_game/mainline/lootframe.lua", "blizzard_uipanels_game/mainline/grouplootframe.lua", "blizzard_uipanels_game/mainline/itemtextframe.lua", "blizzard_uipanels_game/shared/taxiframe.lua", "blizzard_uipanels_game/mainline/bankframe.lua", "blizzard_uipanels_game/mainline/roleselectiontemplate.lua", "blizzard_uipanels_game/mainline/itemref.lua", "blizzard_uipanels_game/mainline/itemrefhandlers.lua", "blizzard_uipanels_game/shared/itemrefhandlersshared.lua", "blizzard_uipanels_game/shared/socialqueue.lua", "blizzard_uipanels_game/mainline/unitpositionframetemplates.lua", "blizzard_uipanels_game/mainline/fogofwarframetemplates.lua", "blizzard_uipanels_game/mainline/worldmapbountyboard.lua", "blizzard_uipanels_game/mainline/worldmapactionbutton.lua", "blizzard_uipanels_game/shared/worldmappoiquantizer.lua", "blizzard_uipanels_game/mainline/worldmapframe.lua", "blizzard_uipanels_game/mainline/warcampaigntemplates.lua", "blizzard_uipanels_game/mainline/campaignoverview.lua", "blizzard_uipanels_game/mainline/maplegendframe.lua", "blizzard_uipanels_game/mainline/eventscheduler.lua", "blizzard_uipanels_game/mainline/questmapframe.lua", "blizzard_uipanels_game/mainline/tabardmodelcontrolbuttonmixin.lua", "blizzard_uipanels_game/mainline/tabardframe.lua", "blizzard_uipanels_game/mainline/guildregistrarframe.lua", "blizzard_uipanels_game/mainline/petitionframe.lua", "blizzard_uipanels_game/mainline/customgossipframebase.lua", "blizzard_uipanels_game/shared/gossipframeshared.lua", "blizzard_uipanels_game/mainline/gossipframe.lua", "blizzard_uipanels_game/shared/vehicleseatindicator.lua", "blizzard_uipanels_game/mainline/localization.lua", "blizzard_uiwidgets/blizzard_widgetsutil.lua", "blizzard_uiwidgets/blizzard_uiwidgetmanager.lua", "blizzard_uiwidgets/blizzard_uiwidgetanimationtemplates.lua", "blizzard_uiwidgets/blizzard_uiwidgettemplatebase.lua", "blizzard_uiwidgets/blizzard_uiwidgettemplateiconandtext.lua", "blizzard_uiwidgets/blizzard_uiwidgettemplateicontextandbackground.lua", "blizzard_uiwidgets/blizzard_uiwidgettemplatecapturebar.lua", "blizzard_uiwidgets/blizzard_uiwidgettemplatestatusbar.lua", "blizzard_uiwidgets/blizzard_uiwidgettemplatedoublestatusbar.lua", "blizzard_uiwidgets/blizzard_uiwidgettemplatedoubleiconandtext.lua", "blizzard_uiwidgets/blizzard_uiwidgettemplatestackedresourcetracker.lua", "blizzard_uiwidgets/blizzard_uiwidgettemplateicontextandcurrencies.lua", "blizzard_uiwidgets/blizzard_uiwidgettemplatetextwithstate.lua", "blizzard_uiwidgets/blizzard_uiwidgettemplatehorizontalcurrencies.lua", "blizzard_uiwidgets/blizzard_uiwidgettemplatebullettextlist.lua", "blizzard_uiwidgets/blizzard_uiwidgettemplatescenarioheadercurrenciesandbackground.lua", "blizzard_uiwidgets/blizzard_uiwidgettemplatetextureandtext.lua", "blizzard_uiwidgets/blizzard_uiwidgettemplatespelldisplay.lua", "blizzard_uiwidgets/blizzard_uiwidgettemplatedoublestateiconrow.lua", "blizzard_uiwidgets/blizzard_uiwidgettemplatetextureandtextrow.lua", "blizzard_uiwidgets/blizzard_uiwidgettemplatezonecontrol.lua", "blizzard_uiwidgets/blizzard_uiwidgettemplatecapturezone.lua", "blizzard_uiwidgets/blizzard_uiwidgettemplatetexturewithanimation.lua", "blizzard_uiwidgets/blizzard_uiwidgettemplatediscreteprogresssteps.lua", "blizzard_uiwidgets/blizzard_uiwidgettemplatescenarioheadertimer.lua", "blizzard_uiwidgets/blizzard_uiwidgettemplatetextcolumnrow.lua", "blizzard_uiwidgets/blizzard_uiwidgettemplatespacer.lua", "blizzard_uiwidgets/blizzard_uiwidgettemplateunitpowerbar.lua", "blizzard_uiwidgets/blizzard_uiwidgettemplatefillupframes.lua", "blizzard_uiwidgets/blizzard_uiwidgettemplatetextwithsubtext.lua", "blizzard_uiwidgets/blizzard_uiwidgettemplateitemdisplay.lua", "blizzard_uiwidgets/blizzard_uiwidgettemplatetugofwar.lua", "blizzard_uiwidgets/blizzard_uiwidgettemplatemappinanimation.lua", "blizzard_uiwidgets/blizzard_uiwidgettemplatescenarioheaderdelves.lua", "blizzard_uiwidgets/blizzard_uiwidgettemplatebuttonheader.lua", "blizzard_uiwidgets/blizzard_uiwidgettemplatepreyhuntprogress.lua", "blizzard_uiwidgets/blizzard_uiwidgettopcenterframe.lua", "blizzard_uiwidgets/blizzard_uiwidgetbelowminimapframe.lua", "blizzard_uiwidgets/blizzard_uiwidgetpowerbarframe.lua", "blizzard_uiwidgets/blizzard_uiwidgetcenterscreenframe.lua", "blizzard_uiwidgets/blizzard_uiwidgetsubzonetextframe.lua", "blizzard_unitframe/mainline/builderspenderframe.lua", "blizzard_unitframe/mainline/powerbarcolorutil.lua", "blizzard_unitframe/shared/unitframeutil.lua", "blizzard_unitframe/shared/statusbaroverlaysegment.lua", "blizzard_unitframe/shared/unitframe.lua", "blizzard_unitframe/mainline/unitframe.lua", "blizzard_unitframe/shared/playerframe.lua", "blizzard_unitframe/shared/groupframevisibility.lua", "blizzard_unitframe/shared/partymemberframe.lua", "blizzard_unitframe/mainline/partymemberframe.lua", "blizzard_unitframe/shared/targetframe.lua", "blizzard_unitframe/shared/targetframeaurashared.lua", "blizzard_unitframe/shared/targetframeauracontainer.lua", "blizzard_unitframe/shared/targetframeaurabutton.lua", "blizzard_unitframe/mainline/monkstaggerbar.lua", "blizzard_unitframe/mainline/compactunitframeoptions.lua", "blizzard_unitframe/shared/compactunitframe.lua", "blizzard_unitframe/shared/compactunitframeutil.lua", "blizzard_unitframe/shared/compactunitframecontainer.lua", "blizzard_unitframe/shared/compactraidgroup.lua", "blizzard_unitframe/shared/compactpartyframe.lua", "blizzard_unitframe/mainline/compactarenaframe.lua", "blizzard_unitframe/mainline/monkharmonybar.lua", "blizzard_unitframe/demonhuntersoulfragmentsbar.lua", "blizzard_unitframe/devourerfurybar.lua", "blizzard_unitframe/shared/localization.lua", "blizzard_unitframe/mainline/localization.lua", "blizzard_unitframe/mainline/evokerebonmightbar.lua", "blizzard_unitframe/mainline/petframe.lua", "blizzard_unitframe/mainline/targetframe.lua", "blizzard_unitframe/mainline/totemframe.lua", "blizzard_unitframe/mainline/unitpowerbaralt.lua", "blizzard_unitframe/shared/partyframe.lua", "blizzard_unitframe/mainline/alternatepowerbarbase.lua", "blizzard_unitframe/mainline/runeframe.lua", "blizzard_unitframe/mainline/playerframe.lua", "blizzard_uipaneltemplates/mainline/autocasttemplates.lua", "blizzard_uipaneltemplates/shared/uipanelspellbuttonframe.lua", "blizzard_uipaneltemplates/shared/uipaneltemplatesshared.lua", "blizzard_uipaneltemplates/mainline/uipaneltemplates.lua", "blizzard_storeui/blizzard_shared_storebuttonmixin.lua", "blizzard_storeui/blizzard_shared_storeuitoggle.lua", "blizzard_storeui/blizzard_shared_storeuiinsecure.lua", "blizzard_storeui/shared_localization.lua", "blizzard_storeui/blizzard_shared_storeuitemplates.lua", "blizzard_encounterwarnings/encounterwarningsconstants.lua", "blizzard_encounterwarnings/encounterwarningsutil.lua", "blizzard_encounterwarnings/encounterwarningssettings.lua", "blizzard_encounterwarnings/encounterwarningsviewelements.lua", "blizzard_encounterwarnings/encounterwarningsview.lua", "blizzard_encounterwarnings/encounterwarnings.lua", "blizzard_staticpopup_game/gamedialogdefsutil.lua", "blizzard_staticpopup_game/gamedialogdefs.lua", "blizzard_staticpopup_game/mainline/gamedialogdefs.lua", "blizzard_staticpopup_game/gamedialog.lua", "blizzard_staticpopup_game/mainline/gamedialog.lua", "blizzard_garrisonbase/garrisonbaseutils.lua", "blizzard_mawbuffs/blizzard_mawbuffs.lua", "blizzard_petbattleui/shared/blizzard_petbattleui.lua", "blizzard_petbattleui/mainline/blizzard_petbattleui.lua", "blizzard_petbattleui/shared/localization.lua", "blizzard_moneyframe/shared/moneyframe.lua", "blizzard_moneyframe/mainline/moneyframe.lua", "blizzard_moneyframe/shared/moneyinputframe.lua", "blizzard_moneyframe/mainline/moneyinputframe.lua", "blizzard_moneyframe/mainline/localization.lua", "blizzard_narration/blizzard_narrationutil.lua", "blizzard_narration/blizzard_narrationeditbox.lua", "blizzard_narration/blizzard_narrationslider.lua", "blizzard_narration/blizzard_narrationhtml.lua", "blizzard_narration/blizzard_narrationsourcemouse.lua", "blizzard_narration/blizzard_narrationmanager.lua", "blizzard_matchmakingqueuedisplay/blizzard_matchmakingqueuedisplay.lua", "blizzard_recentallies/blizzard_recentalliesutil.lua", "blizzard_recentallies/blizzard_recentalliestemplates.lua", "blizzard_reportframeglue/reportframe.lua", "blizzard_staticpopup/staticpopup.lua", "blizzard_staticpopup/sharedtemplates.lua", "blizzard_staticpopup/shareddialogdefs.lua", "blizzard_sharedtalentui/blizzard_sharedtalentutil.lua", "blizzard_sharedtalentui/blizzard_sharedtalentbuttontemplates.lua", "blizzard_sharedtalentui/blizzard_talentbuttonanimutil.lua", "blizzard_sharedtalentui/blizzard_talentbuttonanim.lua", "blizzard_sharedtalentui/blizzard_talentdisplay.lua", "blizzard_sharedtalentui/blizzard_talentbuttonart.lua", "blizzard_sharedtalentui/blizzard_talentredbutton.lua", "blizzard_sharedtalentui/blizzard_talentarmorset.lua", "blizzard_sharedtalentui/blizzard_talentbuttonbase.lua", "blizzard_sharedtalentui/blizzard_talentbuttonspend.lua", "blizzard_sharedtalentui/blizzard_talentbuttonselect.lua", "blizzard_sharedtalentui/blizzard_talentbuttonselectexpanded.lua", "blizzard_sharedtalentui/blizzard_talentbuttontiertracktemplates.lua", "blizzard_sharedtalentui/blizzard_talentcard.lua", "blizzard_sharedtalentui/blizzard_talentframelist.lua", "blizzard_sharedtalentui/blizzard_talentframegrid.lua", "blizzard_sharedtalentui/blizzard_autocommittraitframe.lua", "blizzard_sharedtalentui/blizzard_sharedtalentframe.lua", "blizzard_sharedtalentui/blizzard_sharedtalentselectiontemplates.lua", "blizzard_textstatusbar/textstatusbar.lua", "blizzard_tieredentrancetraits/blizzard_tieredentrancetraits.lua", "blizzard_worldmap/questlogownermixin.lua", "blizzard_worldmap/maptexturepreloader.lua", "blizzard_worldmap/blizzard_worldmap.lua", "blizzard_deprecated/mainline/deprecated_12_0_1.lua", "blizzard_deprecated/mainline/deprecated_12_0_5.lua", "blizzard_deprecated/mainline/deprecated_12_0_7.lua", "blizzard_deprecated/mainline/deprecated_12_1_0.lua", "blizzard_deprecated/shared/deprecated_12_1_0.lua"];
const HANDLER_ARGS = { OnEvent: 'self, event, ...', OnClick: 'self, button, down', OnUpdate: 'self, elapsed', OnEnter: 'self, motion', OnLeave: 'self, motion', OnMouseDown: 'self, button', OnMouseUp: 'self, button, upInside', OnMouseWheel: 'self, delta', OnKeyDown: 'self, key', OnKeyUp: 'self, key', OnChar: 'self, text', OnValueChanged: 'self, value, userInput', OnTextChanged: 'self, userInput', OnDragStart: 'self, button', OnDragStop: 'self', OnSizeChanged: 'self, width, height', OnVerticalScroll: 'self, offset', OnHorizontalScroll: 'self, offset', OnScrollRangeChanged: 'self, xrange, yrange', OnAttributeChanged: 'self, name, value', OnTooltipSetItem: 'self', OnHyperlinkClick: 'self, link, text, button', OnHyperlinkEnter: 'self, link, text', OnHyperlinkLeave: 'self', OnMinMaxChanged: 'self, min, max', OnEditFocusGained: 'self', OnEditFocusLost: 'self', OnEnterPressed: 'self', OnEscapePressed: 'self', OnTabPressed: 'self', OnSpacePressed: 'self', OnCursorChanged: 'self, x, y, w, h' };

const FRAMEISH = t => !['texture', 'fontstring', 'line', 'masktexture', 'font'].includes(t);
const isTex = r => r.kind === 'texture' || r.kind === 'line' || r.kind === 'masktexture';
const T = {
  R: r => r.kind !== 'font', F: r => r.kind === 'frame', TX: isTex, FS: r => r.kind === 'fontstring', FO: r => r.kind === 'font' || r.kind === 'fontstring' || r.type === 'editbox',
  B: r => r.kind === 'frame' && (r.type === 'button' || r.type === 'checkbutton'), C: r => r.type === 'checkbutton', E: r => r.type === 'editbox',
  MDL: r => /model$/.test(r.type || ''), SH: r => r.type === 'simplehtml', GT: r => r.type === 'gametooltip', SL: r => r.type === 'slider', SB: r => r.type === 'statusbar', SF: r => r.type === 'scrollframe', VAL: r => r.type === 'slider' || r.type === 'statusbar', CD: r => r.type === 'cooldown',
  TXT: r => r.kind === 'fontstring' || r.type === 'button' || r.type === 'checkbutton' || r.type === 'editbox', JUS: r => r.kind === 'fontstring' || r.type === 'editbox' || r.kind === 'font'
};

class LuaErr extends Error {}

function lua51(code) {
  let out = '', i = 0, last = '';
  const n = code.length;
  while (i < n) {
    const c = code[i];
    if (c === '-' && code[i + 1] === '-') {
      const m = /^--\[(=*)\[/.exec(code.slice(i, i + 64));
      if (m) { const end = code.indexOf(']' + m[1] + ']', i + m[0].length); const j = end < 0 ? n : end + m[1].length + 2; out += code.slice(i, j); i = j; continue; }
      const e = code.indexOf('\n', i); const j = e < 0 ? n : e; out += code.slice(i, j); i = j; continue;
    }
    if (c === '[') {
      const m = /^\[(=*)\[/.exec(code.slice(i, i + 64));
      if (m) { const end = code.indexOf(']' + m[1] + ']', i + m[0].length); const j = end < 0 ? n : end + m[1].length + 2; out += code.slice(i, j); i = j; continue; }
    }
    if (c === '"' || c === "'") {
      out += c; i++;
      while (i < n && code[i] !== c && code[i] !== '\n') {
        if (code[i] === '\\') {
          const d = code[i + 1];
          if (d !== undefined && /[abfnrtv\\"'\n\r0-9]/.test(d)) { out += '\\' + d; i += 2; }
          else if (d !== undefined) { out += d; i += 2; }
          else { out += '\\'; i++; }
        } else { out += code[i]; i++; }
      }
      if (i < n) { out += code[i]; i++; }
      last = '"';
      continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      const w = /^[A-Za-z_][A-Za-z0-9_]*/.exec(code.slice(i, i + 256))[0];
      i += w.length;
      if (w === 'goto') {
        let k = i; while (k < n && /\s/.test(code[k])) k++;
        const nx = code[k] || '', nx2 = code[k + 1] || '';
        if (last === '.') { out = out.replace(/\.\s*$/, ''); out += '["goto"]'; }
        else if (last === ':') out += w;
        else if (/[A-Za-z_]/.test(nx)) out += w;
        else if (nx === '=' && nx2 !== '=') out += /[{,;]/.test(last) ? '["goto"]' : '_G["goto"]';
        else out += 'goto_';
      } else out += w;
      last = 'w';
      continue;
    }
    if (!/\s/.test(c)) last = c;
    out += c; i++;
  }
  return out;
}

export class Runtime {
  constructor(opts) {
    this.o = opts;
    const base = opts.data;
    const d = Object.create(base);
    d.templates = new Map(base.templates); d.fonts = new Map(base.fonts);
    d.localDir = opts.dir; d.addonName = opts.name;
    d.onAsset = null;
    this.data = d;
    this.regs = new Map(); this.roots = []; this.ver = 0; this.lay = null; this.layVer = -1;
    this.addonDocs = new Set(); this.events = new Map(); this.problems = []; this.fontObjs = new Map();
    this.focus = null; this.hover = null; this.pressed = null; this.moving = null; this.checked = new Set();
    this.t0 = performance.now(); this.loaded = false; this.mods = {}; this.cvars = { loaddeprecationfallbacks: '1' }; this.cursorPos = [0, 0];
    const mc = document.createElement('canvas').getContext('2d');
    this.measure = makeMeasure(mc, d);
    this.known = new Set();
    for (const list of Object.values(opts.api.widgets || {})) for (const f of list) this.known.add(f.name);
    this.L = lauxlib.luaL_newstate();
    lualib.luaL_openlibs(this.L);
    // like the game: a script that runs too long is stopped with an error instead of hanging the editor
    this._depth = 0; this._deadline = 0;
    lua.lua_sethook(this.L, L2 => {
      if (this._deadline && performance.now() > this._deadline) {
        // give the error handler a moment to report it; if the addon catches the error and keeps looping, it fires again
        this._deadline = performance.now() + 1000;
        lauxlib.luaL_error(L2, to_luastring('script ran too long'));
      }
    }, lua.LUA_MASKCOUNT, 10000);
  }

  // time limit for one call from the editor into Lua (nested calls share the outer limit)
  guarded(fn) {
    if (this._depth++ === 0) this._deadline = performance.now() + SCRIPT_LIMIT_MS;
    try { return fn(); } finally { if (--this._depth === 0) this._deadline = 0; }
  }

  get uiScale() { return this.o.uiScale ? this.o.uiScale() : 1; }

  push(v, seen) {
    const L = this.L;
    lua.lua_checkstack(L, 8);
    if (v && typeof v === 'object' && v._ref == null) {
      seen = seen || new Set();
      if (seen.has(v) || seen.size > 200) { if (!this._cycWarned) { this._cycWarned = true; console.error('Run mode: cyclic value pushed', new Error().stack.split('\n').slice(2, 9).join(' | ')); } lua.lua_pushnil(L); return; }
      seen.add(v);
    }
    if (v === undefined || v === null) lua.lua_pushnil(L);
    else if (typeof v === 'boolean') lua.lua_pushboolean(L, v);
    else if (typeof v === 'number') { if (Number.isInteger(v) && Math.abs(v) < 2 ** 52) lua.lua_pushinteger(L, v); else lua.lua_pushnumber(L, v); }
    else if (typeof v === 'string') lua.lua_pushstring(L, to_luastring(v));
    else if (v && v._ref != null) lua.lua_rawgeti(L, lua.LUA_REGISTRYINDEX, v._ref);
    else if (Array.isArray(v)) { lua.lua_createtable(L, v.length, 0); v.forEach((x, i) => { this.push(x, seen); lua.lua_rawseti(L, -2, i + 1); }); seen.delete(v); }
    else if (typeof v === 'object') { lua.lua_newtable(L); for (const [k, x] of Object.entries(v)) { this.push(x, seen); lua.lua_setfield(L, -2, to_luastring(k)); } seen.delete(v); }
    else lua.lua_pushnil(L);
  }

  get(i, depth = 0) {
    const L = this.L;
    lua.lua_checkstack(L, 8);
    switch (lua.lua_type(L, i)) {
      case lua.LUA_TNIL: case lua.LUA_TNONE: return undefined;
      case lua.LUA_TBOOLEAN: return lua.lua_toboolean(L, i);
      case lua.LUA_TNUMBER: return lua.lua_tonumber(L, i);
      case lua.LUA_TSTRING: return lua.lua_tojsstring(L, i);
      case lua.LUA_TTABLE: {
        const ai = lua.lua_absindex(L, i);
        lua.lua_rawgeti(L, ai, 0);
        if (lua.lua_type(L, -1) === lua.LUA_TNUMBER) { const id = lua.lua_tointeger(L, -1); lua.lua_pop(L, 1); return this.regs.get(id) || null; }
        lua.lua_pop(L, 1);
        if (depth > 3) return {};
        const out = {};
        lua.lua_pushnil(L);
        while (lua.lua_next(L, ai) !== 0) {
          const kt = lua.lua_type(L, -2);
          if (kt === lua.LUA_TSTRING || kt === lua.LUA_TNUMBER) {
            const k = kt === lua.LUA_TSTRING ? lua.lua_tojsstring(L, -2) : lua.lua_tonumber(L, -2);
            out[k] = this.get(-1, depth + 1);
          }
          lua.lua_pop(L, 1);
        }
        return out;
      }
      case lua.LUA_TFUNCTION: return { _fn: true };
      default: return undefined;
    }
  }

  fn(name, f) {
    const L = this.L;
    lua.lua_pushcfunction(L, L2 => {
      const prevL = this.L;
      this.L = L2;
      try { return this.fnBody(name, f, L2); } finally { this.L = prevL; }
    });
    lua.lua_setfield(L, -2, to_luastring(name));
  }

  fnBody(name, f, L2) {
    this._curFn = name;
    {
      const n = lua.lua_gettop(L2);
      const args = [];
      for (let i = 1; i <= n; i++) args.push(this.get(i));
      let res;
      try { res = f(...args); }
      catch (e) {
        if (e instanceof LuaErr) { lua.lua_pushstring(L2, to_luastring(e.message)); return lua.lua_error(L2); }
        console.error(e);
        lua.lua_pushstring(L2, to_luastring('Run mode internal error in ' + name + ': ' + (e && e.message)));
        return lua.lua_error(L2);
      }
      if (res === undefined) return 0;
      if (Array.isArray(res) && res._multi) { if (!lua.lua_checkstack(L2, res.length + 20) || (this.L !== L2 && !lua.lua_checkstack(this.L, res.length + 20))) { lua.lua_pushstring(L2, to_luastring('too many results (' + res.length + ') in ' + name)); return lua.lua_error(L2); } for (const x of res) this.push(x); return res.length; }
      this.push(res);
      return 1;
    }
  }

  callLua(name, ...args) { if (typeof process !== 'undefined' && process.env && process.env.TRACE) process.stderr.write('CALL ' + name + ' ' + String(args[0]).slice(0, 60) + ' ' + String(args[1]) + '\n');
    const L = this.L;
    const top = lua.lua_gettop(L);
    lua.lua_getglobal(L, to_luastring(name));
    for (const a of args) { if (typeof process !== 'undefined' && process.env && process.env.WD_DBG && a && typeof a === 'object' && a._ref == null) console.error('DBG callLua', name, args.map(q => q && typeof q === 'object' ? 'OBJ:' + q.kind + ':' + q.id : String(q)).join(' '), a.kind, a.id, Object.keys(a).slice(0,15).join(',')); this.push(a); }
    const st = this.guarded(() => lua.lua_pcall(L, args.length, lua.LUA_MULTRET, 0));
    const n = lua.lua_gettop(L) - top;
    const out = [];
    if (st !== lua.LUA_OK) { this.error(lua.lua_tojsstring(L, -1), ''); lua.lua_settop(L, top); return out; }
    for (let i = 1; i <= n; i++) out.push(this.get(top + i));
    lua.lua_settop(L, top);
    return out;
  }

  runChunk(code, chunk, args = [], quiet = false) { if (typeof process !== 'undefined' && process.env && process.env.TRACE) process.stderr.write('CHUNK ' + chunk + '\n');
    const L = this.L;
    const top = lua.lua_gettop(L);
    code = String(code).replace(/^\uFEFF/, '');
    if (!quiet && !/^=/.test(chunk)) { const ad = this.addonDefs || (this.addonDefs = new Set()); for (const x of code.matchAll(/function\s+[\w.:]+[.:](\w+)\s*\(|[.:](\w+)\s*=\s*function\b|\[\s*["'](\w+)["']\s*\]\s*=/g)) ad.add(x[1] || x[2] || x[3]); }
    if (chunk[0] === '@' && typeof args[0] === 'string') (this.chunkDir || (this.chunkDir = new Map())).set(chunk.slice(1), args[0]);
    let st = lauxlib.luaL_loadbuffer(L, to_luastring(code), null, to_luastring(chunk));
    if (st !== lua.LUA_OK && /invalid escape sequence|'goto'/.test(lua.lua_tojsstring(L, -1))) { lua.lua_settop(L, top); st = lauxlib.luaL_loadbuffer(L, to_luastring(lua51(code)), null, to_luastring(chunk)); }
    if (st !== lua.LUA_OK) { const m = lua.lua_tojsstring(L, -1); lua.lua_settop(L, top); if (!quiet) this.error(m, ''); return false; }
    lua.lua_getglobal(L, to_luastring('WD_safe'));
    lua.lua_insert(L, -2);
    for (const a of args) this.push(a);
    const q = this._quiet; if (quiet) this._quiet = true;
    const call = () => lua.lua_pcall(L, args.length + 1, 1, 0);
    if (quiet && this._depth === 0) call(); else this.guarded(call);
    this._quiet = q;
    const ok = lua.lua_toboolean(L, -1);
    lua.lua_settop(L, top);
    return ok;
  }

  multi(...a) { a._multi = true; return a; }
  now() { return (performance.now() - this.t0) / 1000 + 1000; }
  log(s) { this.o.onPrint && this.o.onPrint(s); }
  warn(s) { if (this._deferWarn) { this._deferWarn.push(s); return; } this.o.onWarn && this.o.onWarn(s); }

  error(msg, tb) {
    msg = String(msg);
    if (this._quiet) { this.warn && this.warn('Blizzard code: ' + msg); return; }
    let file = null, line = 0;
    const m = /^(?:\[string "([^"]*)"\]|([^:\n]+\.(?:lua|xml|toc))):(\d+):/i.exec(msg);
    if (m) { file = m[2] || m[1]; line = +m[3]; }
    if (!file && tb) { const t = /\n\s*([^:\n]+\.(?:lua|xml)):(\d+):/i.exec(tb); if (t) { file = t[1]; line = +t[2]; } }
    if (file && this.blizzNames && this.wlProd && this.wlProd() !== 'wow' && this.wlProd() !== 'wowf' && this.blizzNames.has(file.toLowerCase())) {
      const fr = [...String(tb || '').matchAll(/\n\s*([^:\n]+\.lua):\d+:/gi)].map(x => x[1].toLowerCase());
      if (fr.every(f => this.blizzNames.has(f))) { this.warn && this.warn('Blizzard code: ' + msg); return; }
    }
    const gap = this.gapLabel ? this.gapLabel(msg, file) : null;
    if (gap) msg = '[Run mode gap] ' + msg + ' (' + gap + ')';
    const p = { file, line, msg, tb: tb || '' };
    if (gap) p.gap = gap;
    this.problems.push(p);
    this.o.onError && this.o.onError(p);
  }

  gapLabel(msg, file) {
    const m = /attempt to call (?:a nil value \()?(method|field|global) '([^']+)'/.exec(msg);
    if (!m) return null;
    const name = m[2];
    const tpls = this.missingTpl && (this.missingTpl.get(lc(file || '')) || (file ? null : this.missingTpl.get('')));
    if (m[1] === 'method' && tpls && tpls.size) return 'Run mode doesn\'t have the template ' + [...tpls].map(t => '"' + t + '"').join(', ') + ', so the frame is missing ' + name;
    if (this.gapNames && this.gapNames.has(name)) return 'Run mode doesn\'t support ' + name + ' yet';
    return null;
  }

  changed() { this.ver++; }

  layout() {
    if (this.lay && this.layVer === this.ver) return this.lay;
    const s = this.screen();
    this.prepare();
    this.lay = new Layout(this.roots, { w: s[0], h: s[1] }, this.data, this.measure);
    this.layVer = this.ver;
    this.prepareAfter(this.lay);
    return this.lay;
  }
  screen() { return this.o.screen ? this.o.screen() : [1365.33, 768]; }

  prepare() {}
  prepareAfter(lay) {
    let again = false;
    for (const r of this.regs.values()) {
      if (r.type === 'statusbar' && r.BarTexture) {
        const w = lay.rect(r), [mn, mx] = r.minmax || [0, 1];
        const frac = mx > mn ? Math.max(0, Math.min(1, ((r.value || 0) - mn) / (mx - mn))) : 0;
        const vert = r.orientation === 'VERTICAL', rev = !!r.reverse;
        const bw = (w.r - w.l), bh = (w.b - w.t);
        const bt = r.BarTexture;
        const pt = vert ? (rev ? 'TOPLEFT' : 'BOTTOMLEFT') : (rev ? 'TOPRIGHT' : 'TOPLEFT');
        const nsz = vert ? { w: bw, h: Math.max(0.0001, bh * frac) } : { w: Math.max(0.0001, bw * frac), h: bh };
        const na = [{ point: pt, relTo: r, relativePoint: pt, x: 0, y: 0 }];
        const tc = vert ? [0, 1, rev ? 0 : 1 - frac, rev ? frac : 1] : [rev ? 1 - frac : 0, rev ? 1 : frac, 0, 1];
        if (JSON.stringify([nsz, tc, pt]) !== bt._barKey) { bt._barKey = JSON.stringify([nsz, tc, pt]); bt.size = nsz; bt.anchors = na; bt.texCoords = r.rotatesTexture ? bt.texCoords : (bt._userTc ? bt.texCoords : tc); bt.hidden = frac <= 0; again = true; }
      }
      if (r.type === 'slider' && r.ThumbTexture) {
        const w = lay.rect(r), [mn, mx] = r.minmax || [0, 0];
        const frac = mx > mn ? Math.max(0, Math.min(1, ((r.value || 0) - mn) / (mx - mn))) : 0;
        const th = r.ThumbTexture, tr = lay.rect(th);
        const vert = r.orientation === 'VERTICAL';
        const span = vert ? (w.b - w.t) - (tr.b - tr.t) : (w.r - w.l) - (tr.r - tr.l);
        const a = vert ? { point: 'TOP', relTo: r, relativePoint: 'TOP', x: 0, y: -frac * Math.max(0, span) } : { point: 'LEFT', relTo: r, relativePoint: 'LEFT', x: frac * Math.max(0, span), y: 0 };
        const key = JSON.stringify([a.point, a.x, a.y]);
        if (key !== th._thumbKey) { th._thumbKey = key; th.anchors = [a]; again = true; }
      }
      if (r.scrollChildOf) {
        const sf = r.scrollChildOf;
        const a = { point: 'TOPLEFT', relTo: sf, relativePoint: 'TOPLEFT', x: -(sf.hscroll || 0), y: sf.vscroll || 0 };
        const key = a.x + ',' + a.y;
        if (key !== r._scKey) { r._scKey = key; r.anchors = [a]; again = true; }
      }
    }
    if (again) { this.lay = new Layout(this.roots, this.lay.screen, this.data, this.measure); }
  }

  rect(r) { const lay = this.layout(); return lay.rect(r); }
  anchored(r) { if (!r.anchors || !r.anchors.length) return !r.parent && r !== this.uiParent ? false : r === this.uiParent; return true; }

  visible(r) { for (let x = r; x; x = x.parent) if (x.hidden) return false; return true; }

  register(r, parent) {
    walk(r, x => {
      if (this.regs.has(x.id)) return;
      this.regs.set(x.id, x);
      if (x.kind === 'frame' && (x.type === 'button' || x.type === 'checkbutton')) { x.clicks = x.clicks || new Set(['LeftButtonUp']); x.mouse = true; }
      if (x.kind === 'frame' && (x.type === 'editbox' || x.type === 'slider')) x.mouse = true;
      if (x.attrs && x.attrs.enableMouse === 'true') x.mouse = true;
      if (x.type === 'scrollframe') x.clip = true;
      if (x.attrs && x.attrs.movable === 'true') x.movable = true;
      if (x.attrs && x.attrs.enableKeyboard === 'true') x.keyboard = true;
      if (x.type === 'editbox') { x.attrs.text = x.attrs.text || ''; if (x.attrs.autoFocus !== 'false' && this.loaded === false) x.autoFocus = x.attrs.autoFocus !== 'false'; }
      if (x.type === 'statusbar' || x.type === 'slider') { x.minmax = [+(x.attrs.minValue || 0), +(x.attrs.maxValue || 0)]; x.value = +(x.attrs.defaultValue || 0); x.orientation = (x.attrs.orientation || 'HORIZONTAL').toUpperCase(); x.step = +(x.attrs.valueStep || 0); }
      if (x.type === 'statusbar' && !x.BarTexture) {
        const bt = x.regions.find(q => q.special === 'BarTexture');
        if (bt) x.BarTexture = bt;
      }
      const ot = TYPE_NAMES[x.kind === 'frame' ? x.type : x.kind] || 'Frame';
      const pid = x.parent ? x.parent.id : null;
      this.callLua('WD_reg', x.id, ot, x.name || null, pid, x.parentKey || null);
      this.mkref(x);
    });
    this.changed();
  }

  mkref(x) {
    const L = this.L;
    lua.lua_getglobal(L, to_luastring('WD_objget'));
    lua.lua_pushinteger(L, x.id);
    lua.lua_call(L, 1, 1);
    x._ref = lauxlib.luaL_ref(L, lua.LUA_REGISTRYINDEX);
  }

  applyXml(r) {
    const order = [];
    walk(r, x => { if (x.kind === 'frame' || isTex(x) || x.kind === 'fontstring') order.push(x); });
    for (const x of order) {
      if (!x.anchors || x._anchorsChecked) continue;
      x._anchorsChecked = true;
      x.anchors = x.anchors.filter(a => {
        if (!a.el || a.relTo) return true;
        if (a.relativeKey) return /^\$parent/i.test(a.relativeKey);
        if (a.relativeTo) {
          let p = x.parent, pn = '';
          while (p) { if (p.name) { pn = p.name; break; } p = p.parent; }
          const n = a.relativeTo.replace(/\$parent/gi, pn);
          if (/^uiparent$/i.test(n)) return true;
          const t = this.byName(n);
          return !!t && t !== x;
        }
        return true;
      });
    }
    for (const x of order) if (x.kind === 'frame' && x.ButtonText && x.ButtonText.text != null && !x._lateDone) { x._lateText = x.ButtonText.text; x.ButtonText.text = undefined; }
    for (const x of order) {
      const mixins = [];
      for (const s of x.srcs || []) {
        for (const a of ['mixin', 'secureMixin']) { const v = s.getAttribute(a); if (v) mixins.push(...v.split(',').map(q => q.trim()).filter(Boolean)); }
      }
      if (mixins.length) this.callLua('WD_mixin', x.id, mixins.join(','));
      for (const s of x.srcs || []) {
        const kv = Array.from(s.children).find(c => c.tagName === 'KeyValues');
        if (kv) for (const k of Array.from(kv.children)) if (k.tagName === 'KeyValue') this.callLua('WD_kv', x.id, k.getAttribute('key'), k.getAttribute('value'), lc(k.getAttribute('type') || 'string'));
      }
    }
    for (const x of order) {
      for (const s of x.srcs || []) {
        const an = Array.from(s.children).find(c => c.tagName === 'Animations');
        if (!an) continue;
        const file = (s.ownerDocument && s.ownerDocument._wdFile) || 'xml';
        const groups = [];
        for (const g of Array.from(an.children)) if (g.tagName === 'AnimationGroup') groups.push(animGroupSpec(g, file));
        if (groups.length) this.callLua('WD_xmlanims', x.id, 'return {' + groups.join(',') + '}');
      }
    }
    for (const x of order) {
      for (const s of x.srcs || []) {
        const own = this.addonDocs.has(s.ownerDocument);
        for (const sc of Array.from(s.children).filter(c => c.tagName === 'Scripts'))
        for (const h of Array.from(sc.children)) {
          const name = h.tagName, io = lc(h.getAttribute('intrinsicOrder') || ''), mode = s.getAttribute('intrinsic') === 'true' ? (io === 'postcall' ? 'ipost' : 'ipre') : lc(h.getAttribute('inherit') || '');
          const fname = h.getAttribute('function'), meth = h.getAttribute('method');
          const body = h.textContent;
          if (fname) this.callLua('WD_xmlscript', x.id, name, 'func', fname, mode, own ? '' : 'quiet');
          else if (meth) this.callLua('WD_xmlscript', x.id, name, 'method', meth, mode, own ? '' : 'quiet');
          else if (own && body && body.trim()) {
            const doc = s.ownerDocument, src = doc._wdSrc || '', file = doc._wdFile || 'xml';
            let line = 1;
            const idx = src.indexOf(body);
            if (idx >= 0) line = src.slice(0, idx).split('\n').length;
            const code = '\n'.repeat(Math.max(0, line - 1)) + 'return function(' + (HANDLER_ARGS[name] || 'self, ...') + ') ' + body + ' end';
            this._scriptKeys = this._scriptKeys || new WeakMap();
            let key = this._scriptKeys.get(h);
            if (!key) { key = (this._scriptKeyN = (this._scriptKeyN || 0) + 1); this._scriptKeys.set(h, key); }
            this.callLua('WD_xmlscript', x.id, name, 'src', code, mode, '@' + file, key);
          } else if (own) this.callLua('WD_xmlscript', x.id, name, 'none', '', mode);
        }
      }
    }
    const post = [];
    const visit = x => { for (const c of x.children || []) visit(c); post.push(x); };
    visit(r);
    for (const x of post) {
      if (x.kind !== 'frame') continue;
      for (const g of x.regions || []) if (g._hasLoad === undefined && (g.srcs || []).some(q => Array.from(q.children).some(c => c.tagName === 'Scripts'))) { g._hasLoad = true; this.callLua('WD_fire', g.id, 'OnLoad'); }
      if (x._lateText !== undefined) { x.ButtonText.text = x._lateText; x._lateText = undefined; x._lateDone = true; this.changed(); }
      this.callLua('WD_fire', x.id, 'OnLoad');
      if (this.visible(x)) this.callLua('WD_fire', x.id, 'OnShow');
    }
  }

  textureFor(owner, layer, template, sub, tag = 'Texture') {
    const doc = document.implementation.createDocument(null, 'Ui');
    const e = doc.createElement(tag);
    if (template) e.setAttribute('inherits', template);
    const reg = buildRegion(e, owner, this.data, {});
    reg.layer = (layer || 'ARTWORK').toUpperCase(); reg.subLevel = sub || 0;
    if (!reg.anchors || (reg.anchors && !reg.anchors.length)) reg.anchors = null;
    owner.regions.push(reg);
    this.register(reg);
    if (template && reg.srcs) {
      const mixins = [];
      for (const s of reg.srcs) for (const a of ['mixin', 'secureMixin']) { const v = s.getAttribute && s.getAttribute(a); if (v) mixins.push(...v.split(',').map(q => q.trim()).filter(Boolean)); }
      if (mixins.length) this.callLua('WD_mixin', reg.id, mixins.join(','));
      for (const s of reg.srcs) {
        const kv = Array.from(s.children || []).find(c => c.tagName === 'KeyValues');
        if (kv) for (const k of Array.from(kv.children)) if (k.tagName === 'KeyValue') this.callLua('WD_kv', reg.id, k.getAttribute('key'), k.getAttribute('value'), lc(k.getAttribute('type') || 'string'));
      }
    }
    return reg;
  }

  createFrame(ftype, name, parent, template) {
    const doc = document.implementation.createDocument(null, 'Ui');
    const t = lc(ftype);
    const tagMap = { frame: 'Frame', button: 'Button', checkbutton: 'CheckButton', editbox: 'EditBox', slider: 'Slider', statusbar: 'StatusBar', scrollframe: 'ScrollFrame', cooldown: 'Cooldown', gametooltip: 'GameTooltip', messageframe: 'MessageFrame', scrollingmessageframe: 'ScrollingMessageFrame', model: 'Model', playermodel: 'PlayerModel', dressupmodel: 'DressUpModel', modelscene: 'ModelScene', colorselect: 'ColorSelect', simplehtml: 'SimpleHTML' };
    const e = doc.createElement(tagMap[t] || (FRAME_TYPES.has(t) || !this.intrinsicFor(t) ? 'Frame' : this.intrinsicFor(t).el.getAttribute('name')));
    if (name) e.setAttribute('name', name);
    if (template) e.setAttribute('inherits', template);
    const p = parent || null;
    const r = buildRegion(e, p, this.data, {});
    if (p) p.children.push(r); else this.roots.push(r);
    if (r.hidden === undefined) r.hidden = false;
    this.register(r);
    this.applyXml(r);
    if (this.fillSimpleHtml) this.fillSimpleHtml(r);
    return r;
  }

  frameTypeOk(t) { t = lc(t); return FRAME_TYPES.has(t) || t === 'frame' || !!this.intrinsicFor(t); }
  intrinsicFor(t, xml) {
    const it = this.data.templates.get(lc(t));
    if (!it || !it.intrinsic) return null;
    if (xml && it.priority >= 10) return null;
    const b = lc(it.el.tagName);
    if (FRAME_TYPES.has(b) || b === 'frame') return it;
    const bt = this.data.templates.get(b);
    return bt && bt.intrinsic && bt.priority < 10 ? it : null;
  }
  xmlTagOk(t) { t = lc(t); return FRAME_TYPES.has(t) || t === 'frame' || !!this.intrinsicFor(t, true); }

  buildXmlFrame(el) {
    const parentName = el.getAttribute('parent');
    let parent = null;
    if (parentName) { const p = this.byName(parentName); if (p) parent = p; }
    const r = buildRegion(el, parent, this.data, { owned: true });
    if (el.getAttribute('inherits')) r.tpl = el.getAttribute('inherits');
    { const doc = el.ownerDocument, file = doc && doc._wdFile;
      if (file) { let line = 0; const nm = el.getAttribute('name'), src = doc._wdSrc || '';
        if (nm && src) { const i = src.search(new RegExp('<' + el.tagName + '\\b[^>]*\\bname="' + nm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '"')); if (i >= 0) line = src.slice(0, i).split('\n').length; }
        r.src = { file, line, own: this.addonDocs.has(doc) }; } }
    if (parent) parent.children.push(r); else this.roots.push(r);
    this.register(r);
    this.applyXml(r);
    return r;
  }

  byName(n) {
    if (/^uiparent$/i.test(n)) return this.uiParent;
    const v = this.callLua('WD_global', n)[0];
    return v && v.id ? v : null;
  }

  setParent(r, p) {
    const old = r.parent;
    if (old === p) return;
    if (r.kind === 'frame') {
      if (old) old.children = old.children.filter(x => x !== r); else this.roots = this.roots.filter(x => x !== r);
      if (p) p.children.push(r); else this.roots.push(r);
      if (p && !r.fixedLevel) { const d = (p.frameLevel + 1) - r.frameLevel; walk(r, x => { if (x.kind === 'frame') x.frameLevel += d; }); }
      if (p && !r.fixedStrata && !r.attrs.frameStrata && !r.strataSet) walk(r, x => { if (x.kind === 'frame' && !x.strataSet) x.strata = p.strata; });
    } else {
      if (old) old.regions = old.regions.filter(x => x !== r);
      if (p) p.regions.push(r);
    }
    r.parent = p;
    this.changed();
  }

  setShown(r, on) {
    on = !!on;
    if (r.hidden === !on) return;
    const before = this.visible(r);
    r.hidden = !on;
    this.changed();
    const after = this.visible(r);
    if (before !== after && r.kind === 'frame') this.fireVis(r, after ? 'OnShow' : 'OnHide');
  }
  fireVis(r, h) {
    const list = [];
    const visit = x => { if (x !== r && x.hidden) return; list.push(x); for (const c of x.children) visit(c); };
    visit(r);
    if (h === 'OnHide') { for (const x of list) { if (this.focus === x) this.clearFocus(); if (this.moving && this.moving.r === x) this.moving = null; } }
    for (const x of list) this.callLua('WD_fire', x.id, h);
  }

  clearFocus() { const f = this.focus; if (!f) return; this.focus = null; this.callLua('WD_fire', f.id, 'OnEditFocusLost'); }
  setFocus(r) { if (this.focus === r) return; if (this.focus) this.clearFocus(); this.focus = r; this.callLua('WD_fire', r.id, 'OnEditFocusGained'); }

  setValue(r, v, user) {
    const [mn, mx] = r.minmax || [0, 0];
    v = Math.max(mn, Math.min(mx, +v || 0));
    if (r.type === 'slider' && user && r.step > 0 && r.obeyStep !== false) v = mn + Math.round((v - mn) / r.step) * r.step;
    if (r.value === v) return;
    r.value = v; this.changed();
    this.callLua('WD_fire', r.id, 'OnValueChanged', v, !!user);
  }

  fontFrom(obj) {
    if (!obj) return null;
    if (typeof obj === 'string') {
      const fo = this.fontObjs.get(lc(obj));
      if (fo) return fo;
      const fi = this.data.fontInfo(obj);
      if (!fi) return null;
      return { kind: 'font', name: obj, font: { ...fi }, justifyH: fi.justifyH, justifyV: fi.justifyV };
    }
    if (obj.kind === 'font' || obj.kind === 'fontstring') return obj;
    return null;
  }

  fontObject(name) {
    const k = lc(name);
    if (this.fontObjs.has(k)) return this.fontObjs.get(k);
    const fi = this.data.fontInfo(name);
    if (!fi) return null;
    return this.newFont(name, { ...fi });
  }
  newFont(name, font) {
    const doc = document.implementation.createDocument(null, 'Ui');
    const r = { id: 0, kind: 'font', name, font: font || { file: 'Fonts\\FRIZQT__.TTF', height: 12, color: [1, 1, 1, 1] }, attrs: {}, regions: [], children: [], el: doc.createElement('Font') };
    r.id = 1e7 + this.fontObjs.size + 1;
    if (name) this.fontObjs.set(lc(name), r);
    this.regs.set(r.id, r);
    this.callLua('WD_reg', r.id, 'Font', null, null, null);
    this.mkref(r);
    return r;
  }
}

export { LuaErr, T, PRELUDE, BLIZZ_LUA, TYPE_NAMES, FRAMEISH, isTex };
