export const css=`
:host{display:block;--ink:var(--treino-text,#17231f);--soft:var(--treino-muted,#62716c);--line:var(--treino-line,#dce3df);--paper:var(--treino-paper,#fff);--tint:var(--treino-bg,#f6f8f6);--green:var(--treino-primary,#07593d);--lime:var(--treino-accent,#c2f677);--r:var(--treino-radius,14px);font-family:var(--treino-font,inherit);color:var(--ink);background:var(--tint);container-type:inline-size}
*{box-sizing:border-box}
[hidden]{display:none!important}
.shell,dialog{font-size:14px;line-height:1.4;color:var(--ink)}
button,input,select,textarea{font:inherit;color:inherit;min-width:0}
button{border:1px solid var(--line);background:var(--paper);padding:10px 15px;border-radius:9px;cursor:pointer;font-weight:600;display:inline-flex;align-items:center;justify-content:center;gap:8px;line-height:1.25;min-height:41px;transition:background .12s}
button:hover{background:color-mix(in srgb,var(--green) 7%,var(--paper))}
button:disabled{opacity:.45;cursor:default}
:focus-visible{outline:3px solid #69b98b;outline-offset:2px}
button.primary,.active.day{color:white;background:var(--green);border-color:var(--green)}
button.primary:hover{filter:brightness(1.15)}
.ico{height:18px;width:18px;fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round;flex:none}
.plain,.link,.tab{border:none;background:transparent}
.link{color:var(--green)}
.icon{padding:7px;min-width:39px}
.row,.between,.actions,.tabs,.brand,.meta,.tools{display:flex;align-items:center;gap:10px}
.between{justify-content:space-between}
.actions{flex-wrap:wrap}
.tools{gap:6px}
.wrap{max-width:1260px;margin:auto;padding:0 4%}
header{background:var(--paper);border-bottom:1px solid var(--line)}
header .wrap{height:70px;gap:36px}
.brand{font-size:24px;font-weight:800;letter-spacing:-1px}
.brand svg{width:35px}
.tabs,.tab{height:100%}
.tab{border-radius:0;color:var(--soft);position:relative}
.tab.selected{color:var(--green)}
.tab.selected:after{content:'';height:3px;position:absolute;bottom:0;left:10px;right:10px;background:var(--green)}
.status{margin-left:auto;color:var(--soft);font-size:13px}
main.wrap{padding-block:32px 72px}
h1,h2,h3,p{margin:0;overflow-wrap:anywhere}
h1{font-size:clamp(27px,3.2cqw,38px);letter-spacing:-.045em;line-height:1.2}
h2{font-size:24px;letter-spacing:-.035em;line-height:1.24}
h3{font-size:16px;letter-spacing:-.01em}
p{line-height:1.55}
.sub,.meta,small{color:var(--soft);font-size:13px}
.meta{gap:5px;flex-shrink:0}
.meta .ico{width:15px}
.eyebrow{text-transform:uppercase;font-size:11px;font-weight:700;letter-spacing:.085em;color:var(--soft);margin-bottom:5px}
.range{margin:24px 0 16px}
.range strong{font-size:18px;letter-spacing:-.02em}
.range button{padding:7px 11px;min-height:35px}
.week{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:10px;margin-bottom:24px}
.day{flex-direction:column;align-items:flex-start;text-align:left;gap:4px;padding:14px;min-height:150px;border-radius:var(--r)}
.day .between{width:100%;color:var(--soft);font-size:12px;letter-spacing:.05em}
.day strong{font-size:27px;line-height:1.1}
.day .dayname{font-size:14px;margin-top:auto;max-width:100%;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow-wrap:anywhere}
.day.rest{background:transparent;color:var(--soft)}
.day.active>*{color:white}
.day.active .ico{color:var(--lime)}
.today{box-shadow:inset 0 0 0 1.5px #69ad68}
.panel,.card,dialog{background:var(--paper);border:1px solid var(--line);border-radius:var(--r)}
.panel{padding:24px}
.section{margin:24px 0 16px}
.heading{margin-bottom:21px}
.heading>div:first-child{min-width:0}
.heading .row{flex-wrap:wrap}
.heading h2{overflow-wrap:anywhere;max-width:100%}
.table{display:grid;grid-template-columns:minmax(200px,1fr) 10% 17% 12% 12% 42px;align-items:center;gap:8px;border-bottom:1px solid var(--line);padding:9px 8px;text-align:center}
.table.head{background:var(--tint);font-size:12px;font-weight:650;color:var(--soft);border:none;border-radius:7px}
.table.head span:first-child{text-align:left;padding-left:30px}
.table input,.table .step{width:100%;max-width:80px;margin:auto;text-align:center}
.table input{padding:7px 2px;appearance:textfield;min-height:36px}
input::-webkit-inner-spin-button{appearance:none}
.table .row{min-width:0;gap:6px}
.name{font-weight:650;text-align:left;overflow-wrap:anywhere}
.detail{flex:1;padding:0;justify-content:flex-start;gap:14px;min-width:0}
.thumb{display:grid;place-items:center;width:65px;height:61px;flex:none;border-radius:9px;background:var(--tint);position:relative;overflow:hidden}
.thumb>svg,.thumb>img{height:100%;width:100%;object-fit:contain}
.thumb .watch{position:absolute;width:18px;height:18px;display:grid;place-items:center;bottom:2px;right:2px;color:white;border-radius:50%;background:var(--green)}
.watch .ico{width:10px;height:10px;fill:currentColor}
.grip{color:var(--soft);cursor:grab}
.dragging{opacity:.4}
.foot{margin-top:16px}
.empty{text-align:center;display:grid;justify-items:center;gap:13px;padding:55px 12px}
.empty>.ico{width:36px;height:36px;color:var(--green)}
input,textarea,select{background:var(--paper);border:1px solid var(--line);border-radius:8px;width:100%;min-height:42px;padding:10px;font-size:14px;font-weight:450}
textarea{resize:vertical}
.filters{display:grid;grid-template-columns:2fr 1fr 1fr;gap:10px;margin:22px 0 12px}
.filters label{position:relative}
.filters label .ico{position:absolute;left:11px;top:12px;color:var(--soft)}
.filters input{padding-left:36px}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(315px,100%),1fr));gap:12px;margin-top:12px}
.card{display:flex;align-items:center;gap:8px;padding:14px;min-width:0}
.card .sub{display:block;margin-top:5px}
dialog{width:min(490px,95%);max-height:90dvh;padding:22px;box-shadow:0 12px 80px #10251e22;overscroll-behavior:contain}
dialog::backdrop{background:#10251e66}
dialog.wide{width:min(810px,95%)}
dialog .heading{margin-bottom:15px}
dialog .card{padding:10px}
.stack{display:grid;gap:15px}
.formgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}
label{display:grid;gap:6px;font-weight:600;font-size:13px}
.span{grid-column:1/-1}
.end{justify-content:flex-end;margin-top:6px}
.danger,.error{color:#ad2b2b}
.error:not(:empty){background:#fff0ee;border-radius:8px;padding:12px;margin:10px 0;display:flex;align-items:center;justify-content:space-between;gap:8px}
.errmsg{white-space:pre-line}
.full{width:100%}
.media{height:230px;display:grid;place-items:center;border-radius:12px;background:var(--tint);overflow:hidden}
.media svg,.media img,.media video{width:100%;height:230px;object-fit:contain}
.pill{background:var(--tint);border-radius:30px;padding:6px 12px;font-size:13px;color:var(--green);font-weight:600}
.session{max-width:630px;margin:0 auto}
.session .media,.session .media>*{height:170px}
progress{width:100%;accent-color:var(--green);height:9px}
.timer{padding:18px;background:var(--green);color:white;border-radius:var(--r)}
.timer strong{font-variant-numeric:tabular-nums;font-size:30px}
.timer button{color:var(--ink)}
.log{padding:17px 0;border-top:1px solid var(--line);overflow-wrap:anywhere}
.mobile{display:none}
@container (max-width:980px){
 .wrap{padding-inline:2.5%}.week{gap:5px}.day{padding:10px;min-height:132px}.day .dayname{font-size:12px}.status span{display:none}.table{gap:4px;padding-inline:0}.panel{padding:16px}.heading{flex-wrap:wrap}.table .detail{gap:6px}
}
@container (max-width:760px){
 .desktop,.table.head,.grip,.table>.fields,.table>.row.fields,.day .dayname,.day .meta,.day .ico{display:none}
 .mobile{display:block}
 .wrap{padding-inline:16px}main.wrap{padding-block:20px calc(95px + env(safe-area-inset-bottom))}
 header .wrap{min-height:54px;height:auto;flex-wrap:wrap;gap:0;padding-top:5px;padding-bottom:5px}.tabs{order:3;width:100%}.brand{font-size:21px}.brand svg{width:30px}
 .tabs{position:var(--treino-nav-position,static);bottom:var(--treino-nav-bottom,0);left:0;right:0;justify-content:space-evenly;padding:7px 4px calc(7px + env(safe-area-inset-bottom));height:auto;background:var(--paper);border-top:1px solid var(--line);z-index:5;display:var(--treino-mobile-nav,flex)}
 .tab{font-size:12px;padding:5px 8px;flex-direction:column;gap:4px}.tab .ico{width:21px;height:21px}.tab.selected:after{display:none}
 h2{font-size:21px}h1{font-size:27px}
 button{padding:10px;gap:5px}.actions{gap:6px}.range{margin:16px 0 12px;gap:6px;justify-content:space-between}.range strong{font-size:15px}.range button{padding:6px;min-width:34px}
 .week{gap:4px;margin-bottom:20px}.day{padding:9px 0;align-items:center;border-radius:10px;min-height:66px;gap:4px}.day .between{justify-content:center;font-size:10px}.day strong{font-size:19px}.day:after{content:'';height:4px;width:4px;border-radius:50%;background:currentColor}.day.rest:after{opacity:0}
 .plan{background:none;border:none;padding:0}.heading{gap:10px;margin-bottom:12px}.heading .row{gap:6px}.heading .actions{margin-left:auto}
 .table{grid-template-columns:1fr 38px;background:var(--paper);border-radius:12px;border:1px solid var(--line);padding:10px 7px 10px 10px;margin-block:8px}
 .table .detail{gap:9px}.detail small{margin-top:5px;font-size:12px;line-height:1.5;font-weight:500}.thumb{height:54px;width:54px}.table .name{font-size:14px}
 .foot{flex-direction:column;align-items:stretch}.foot button{min-height:44px}.foot .actions button.primary{width:100%}.heading .actions{gap:4px}.heading .actions button{min-width:38px}.heading>div:first-child{flex:1}.heading .row{display:block}.heading .meta{margin-top:5px}
 .filters{grid-template-columns:1fr 1fr;gap:6px;margin-top:15px}.filters label{grid-column:1/-1}
 input,select,textarea{font-size:16px;padding:9px 6px}dialog{padding:15px}.card{padding:10px}.timer{padding:12px}.timer strong{font-size:24px}
}
`
