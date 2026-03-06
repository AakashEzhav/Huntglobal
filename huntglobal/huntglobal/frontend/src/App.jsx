import { useState, useEffect, useRef, useCallback } from "react";

const API = "http://localhost:3001/api";

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
:root{
  --bg:#06070f;--bg2:#0c0e1e;--bg3:#12152b;--bg4:#181c35;
  --bd:rgba(255,255,255,0.06);--bd2:rgba(255,255,255,0.13);
  --tx:#eef0ff;--tx2:#8890bb;--tx3:#4a5278;
  --or:#ff6b35;--bl:#5b5ef4;--bl2:#7b7ef8;
  --gr:#00e5a0;--gd:#ffd166;--rd:#ff4d6d;
}
html,body{height:100%;background:var(--bg);color:var(--tx);font-family:'Outfit',sans-serif}
::-webkit-scrollbar{width:4px;height:4px}
::-webkit-scrollbar-track{background:transparent}
::-webkit-scrollbar-thumb{background:var(--bg4);border-radius:2px}
.shell{display:flex;min-height:100vh}

/* SIDEBAR */
.sb{width:232px;flex-shrink:0;background:var(--bg2);border-right:1px solid var(--bd);display:flex;flex-direction:column;position:sticky;top:0;height:100vh;z-index:20}
.sb-top{padding:22px 20px 18px;border-bottom:1px solid var(--bd)}
.sb-logo{display:flex;align-items:center;gap:10px;margin-bottom:5px}
.sb-ico{width:36px;height:36px;border-radius:11px;background:linear-gradient(135deg,var(--or),var(--bl));display:flex;align-items:center;justify-content:center;font-size:19px;box-shadow:0 4px 16px rgba(255,107,53,0.4);flex-shrink:0}
.sb-name{font-weight:900;font-size:19px;background:linear-gradient(90deg,var(--or),var(--bl2));-webkit-background-clip:text;-webkit-text-fill-color:transparent;letter-spacing:-0.5px}
.sb-tag{font-size:11px;color:var(--tx3);margin-bottom:10px}
.live-pill{display:inline-flex;align-items:center;gap:6px;background:rgba(0,229,160,0.07);border:1px solid rgba(0,229,160,0.18);padding:5px 11px;border-radius:20px}
.live-dot{width:7px;height:7px;border-radius:50%;background:var(--gr);box-shadow:0 0 8px var(--gr);animation:blink 2s infinite}
@keyframes blink{0%,100%{opacity:1}50%{opacity:0.25}}
.live-txt{font-size:11.5px;color:var(--gr);font-weight:700}
.sb-sec{padding:14px 14px 5px;font-size:10px;color:var(--tx3);text-transform:uppercase;letter-spacing:1.5px;font-weight:700}
.nb{display:flex;align-items:center;gap:10px;padding:10px 14px;margin:2px 8px;border-radius:10px;cursor:pointer;font-size:13.5px;font-weight:500;color:var(--tx2);transition:all 0.18s;border:1px solid transparent;user-select:none}
.nb:hover{background:var(--bg3);color:var(--tx)}
.nb.on{background:linear-gradient(135deg,rgba(255,107,53,0.11),rgba(91,94,244,0.11));color:var(--tx);border-color:rgba(255,107,53,0.22)}
.nb-ico{font-size:17px;width:22px;text-align:center;flex-shrink:0}
.nb-badge{margin-left:auto;background:var(--or);color:#fff;font-size:10px;font-weight:800;padding:2px 7px;border-radius:8px;min-width:20px;text-align:center}
.nb-badge.b{background:var(--bl)}
.sb-foot{margin-top:auto;padding:16px;border-top:1px solid var(--bd)}
.ind-pill{display:flex;align-items:center;gap:9px;padding:11px 13px;background:var(--bg3);border:1px solid var(--bd2);border-radius:11px}
.ind-n{font-weight:700;font-size:13px}
.ind-s{color:var(--tx3);font-size:11px;margin-top:2px}

/* MAIN */
.main{flex:1;overflow-y:auto;min-width:0}
.topbar{padding:14px 28px;display:flex;align-items:center;gap:12px;flex-wrap:wrap;border-bottom:1px solid var(--bd);background:rgba(6,7,15,0.9);backdrop-filter:blur(16px);position:sticky;top:0;z-index:10}
.tb-title{font-weight:900;font-size:20px;letter-spacing:-0.5px;white-space:nowrap}
.tb-title span{color:var(--or)}
.tb-sub{font-size:12px;color:var(--tx3)}

/* SEARCH */
.srch-wrap{flex:1;max-width:380px;margin-left:auto;position:relative}
.srch-ico{position:absolute;left:12px;top:50%;transform:translateY(-50%);color:var(--tx3);pointer-events:none}
.srch-input{width:100%;padding:9px 14px 9px 37px;background:var(--bg3);border:1px solid var(--bd);border-radius:10px;color:var(--tx);font-size:13.5px;font-family:'Outfit',sans-serif;outline:none;transition:border-color 0.2s}
.srch-input:focus{border-color:var(--or)}
.srch-input::placeholder{color:var(--tx3)}
.srch-clear{position:absolute;right:10px;top:50%;transform:translateY(-50%);background:none;border:none;color:var(--tx3);cursor:pointer;font-size:16px;padding:2px 4px;border-radius:4px;transition:color 0.15s}
.srch-clear:hover{color:var(--tx)}

.rbtn{display:flex;align-items:center;gap:7px;padding:9px 16px;background:var(--bg3);border:1px solid var(--bd2);border-radius:10px;color:var(--tx2);font-size:13px;font-weight:600;cursor:pointer;font-family:'Outfit',sans-serif;transition:all 0.2s;white-space:nowrap}
.rbtn:hover{border-color:var(--or);color:var(--or)}
.rbtn:disabled{opacity:0.4;cursor:not-allowed}
.rbtn.spin svg{animation:spin 0.9s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
.rbtn.accent{background:linear-gradient(135deg,var(--or),var(--bl));color:#fff;border-color:transparent;box-shadow:0 4px 14px rgba(255,107,53,0.3)}
.rbtn.accent:hover{transform:translateY(-1px);box-shadow:0 6px 20px rgba(255,107,53,0.4)}

/* STATS */
.stats{display:grid;grid-template-columns:repeat(4,1fr);border-bottom:1px solid var(--bd)}
.sbox{padding:20px 24px;border-right:1px solid var(--bd)}
.sbox:last-child{border-right:none}
.snum{font-weight:900;font-size:40px;letter-spacing:-2px;line-height:1;margin-bottom:5px}
.snum.or{color:var(--or)}.snum.gr{color:var(--gr)}.snum.bl{color:var(--bl2)}.snum.gd{color:var(--gd)}
.slbl{font-size:12px;color:var(--tx3);font-weight:500}
.schip{display:inline-block;margin-top:8px;font-size:11px;font-weight:700;padding:3px 8px;border-radius:6px}
.schip.or{background:rgba(255,107,53,0.12);color:var(--or)}
.schip.gr{background:rgba(0,229,160,0.1);color:var(--gr)}
.schip.bl{background:rgba(91,94,244,0.12);color:var(--bl2)}
.schip.gd{background:rgba(255,209,102,0.1);color:var(--gd)}
.schip.rd{background:rgba(255,77,109,0.1);color:var(--rd)}

/* FILTERS */
.fbar{padding:10px 28px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;border-bottom:1px solid var(--bd);background:var(--bg2)}
.fc{padding:6px 14px;border-radius:20px;border:1px solid var(--bd);background:var(--bg3);color:var(--tx2);font-size:12.5px;font-weight:500;cursor:pointer;transition:all 0.18s;font-family:'Outfit',sans-serif;user-select:none}
.fc:hover{border-color:var(--bd2);color:var(--tx)}
.fc.on{border-color:var(--or);background:rgba(255,107,53,0.1);color:var(--or)}
.fc.on.b{border-color:var(--bl2);background:rgba(91,94,244,0.1);color:var(--bl2)}
.fc.on.g{border-color:var(--gr);background:rgba(0,229,160,0.08);color:var(--gr)}
.fc.on.rd{border-color:var(--rd);background:rgba(255,77,109,0.08);color:var(--rd)}
.sort-sel{margin-left:auto;background:var(--bg3);border:1px solid var(--bd);color:var(--tx2);padding:6px 14px;border-radius:9px;font-size:12.5px;font-family:'Outfit',sans-serif;cursor:pointer;outline:none}
.results-count{font-size:12px;color:var(--tx3);white-space:nowrap}

/* SCRAPER STATUS BAR */
.scraper-bar{margin:12px 28px;padding:10px 14px;background:var(--bg2);border:1px solid var(--bd);border-radius:10px;display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.scraper-bar-title{font-size:11px;font-weight:700;color:var(--tx3);text-transform:uppercase;letter-spacing:0.5px;flex-shrink:0}
.scraper-pills{display:flex;flex-wrap:wrap;gap:5px;flex:1}
.scraper-pill{font-size:10.5px;font-weight:600;padding:3px 8px;border-radius:6px;display:flex;align-items:center;gap:4px;border:1px solid transparent}
.scraper-pill.ok{background:rgba(0,229,160,0.07);border-color:rgba(0,229,160,0.18);color:var(--gr)}
.scraper-pill.err{background:rgba(255,77,109,0.07);border-color:rgba(255,77,109,0.18);color:var(--rd)}
.scraper-pill.loading{background:rgba(255,209,102,0.07);border-color:rgba(255,209,102,0.18);color:var(--gd)}
.pill-dot{width:6px;height:6px;border-radius:50%}
.pill-dot.ok{background:var(--gr);box-shadow:0 0 5px var(--gr)}
.pill-dot.err{background:var(--rd)}
.pill-dot.loading{background:var(--gd);animation:blink 1s infinite}
.scraper-updated{font-size:10px;color:var(--tx3);white-space:nowrap}

/* JOBS GRID */
.jw{padding:20px 28px}
.jgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:13px}

/* JOB CARD */
.jcard{background:var(--bg2);border:1px solid var(--bd);border-radius:16px;padding:19px;cursor:pointer;transition:all 0.22s;position:relative;overflow:hidden;display:flex;flex-direction:column;gap:11px;animation:slideUp 0.3s ease both}
@keyframes slideUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
.jcard:hover{border-color:rgba(255,107,53,0.3);transform:translateY(-4px);box-shadow:0 12px 40px rgba(0,0,0,0.35),0 0 28px rgba(255,107,53,0.08)}
.jcard.expired-card{opacity:0.55}
.jcard.expired-card:hover{border-color:rgba(255,77,109,0.3)}

.card-src{position:absolute;top:12px;right:12px;font-size:10px;color:var(--tx3);background:var(--bg4);border:1px solid var(--bd);padding:3px 8px;border-radius:6px;font-weight:600}
.expired-tag{position:absolute;top:12px;left:12px;font-size:10px;font-weight:800;background:rgba(255,77,109,0.12);border:1px solid rgba(255,77,109,0.25);color:var(--rd);padding:3px 8px;border-radius:6px}

.ctop{display:flex;align-items:flex-start;gap:12px}
.coav{width:46px;height:46px;border-radius:12px;flex-shrink:0;background:var(--bg3);border:1px solid var(--bd);display:flex;align-items:center;justify-content:center;font-size:19px;overflow:hidden}
.coav img{width:100%;height:100%;object-fit:cover;border-radius:11px}
.cinfo{flex:1;min-width:0}
.jtitle{font-weight:800;font-size:14.5px;line-height:1.3;margin-bottom:4px;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;padding-right:55px}
.jco-row{font-size:12.5px;color:var(--tx2);display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.jtype{font-size:10px;font-weight:800;padding:2px 6px;border-radius:5px;text-transform:uppercase;letter-spacing:0.3px;flex-shrink:0}
.t-mnc{background:rgba(91,94,244,0.15);color:var(--bl2)}
.t-st{background:rgba(0,229,160,0.1);color:var(--gr)}
.t-yc{background:rgba(255,107,53,0.15);color:var(--or)}

.tags-row{display:flex;flex-wrap:wrap;gap:4px}
.tag{font-size:11px;padding:3px 8px;border-radius:6px;background:var(--bg4);border:1px solid var(--bd);color:var(--tx3);font-weight:500}

.bdg-row{display:flex;flex-wrap:wrap;gap:5px}
.bdg{font-size:11px;font-weight:600;padding:3px 9px;border-radius:7px;display:flex;align-items:center;gap:4px;border:1px solid transparent}
.bdg-v{background:rgba(0,229,160,0.08);border-color:rgba(0,229,160,0.2);color:var(--gr)}
.bdg-r{background:rgba(255,107,53,0.08);border-color:rgba(255,107,53,0.2);color:#ff8c5a}
.bdg-rem{background:rgba(91,94,244,0.08);border-color:rgba(91,94,244,0.2);color:var(--bl2)}
.bdg-in{background:rgba(255,209,102,0.08);border-color:rgba(255,209,102,0.2);color:var(--gd)}

.jfooter{display:flex;align-items:center;justify-content:space-between;padding-top:11px;border-top:1px solid var(--bd)}
.cblock{display:flex;align-items:center;gap:8px}
.cflag{font-size:22px}
.cloc{font-size:12px;font-weight:700}
.crate{font-size:10.5px;color:var(--gd);margin-top:2px;font-weight:600}
.salv{font-weight:900;font-size:14px;color:var(--gr);text-align:right}
.salinr{font-size:10.5px;color:var(--tx3);text-align:right;margin-top:2px}
.posted-ago{font-size:10.5px;color:var(--tx3);margin-top:2px}

/* LOADING */
.loading-wrap{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:80px 28px;gap:18px;text-align:center}
.lring{width:52px;height:52px;border-radius:50%;border:3px solid var(--bg4);border-top-color:var(--or);animation:spin 0.85s linear infinite}
.ltitle{font-weight:900;font-size:19px}
.lsteps{width:100%;max-width:360px;display:flex;flex-direction:column;gap:7px}
.lstep{display:flex;align-items:center;gap:9px;font-size:13px;color:var(--tx2);padding:8px 14px;border-radius:9px;background:var(--bg2);border:1px solid var(--bd);animation:slideUp 0.3s ease both}
.lstep.done{color:var(--gr)}
.lstep-dot{width:7px;height:7px;border-radius:50%;background:var(--or);flex-shrink:0;animation:blink 1.4s infinite}
.lstep.done .lstep-dot{background:var(--gr);animation:none}

/* EMPTY */
.ew{padding:70px 28px;text-align:center}
.eico{font-size:60px;margin-bottom:14px}
.etitle{font-weight:900;font-size:20px;margin-bottom:8px}
.esub{font-size:14px;color:var(--tx2);max-width:420px;margin:0 auto;line-height:1.65}
.retry-btn{margin-top:20px;padding:12px 28px;background:linear-gradient(135deg,var(--or),var(--bl));color:#fff;border:none;border-radius:11px;font-family:'Outfit',sans-serif;font-weight:800;font-size:14px;cursor:pointer;transition:all 0.2s;box-shadow:0 4px 18px rgba(255,107,53,0.35)}
.retry-btn:hover{transform:translateY(-2px)}

/* NO BACKEND */
.no-backend{margin:20px 28px;padding:18px 20px;background:rgba(255,77,109,0.07);border:1px solid rgba(255,77,109,0.22);border-radius:14px}
.no-backend h3{font-size:15px;font-weight:800;margin-bottom:8px;color:var(--rd)}
.no-backend p{font-size:13px;color:var(--tx2);line-height:1.65;margin-bottom:10px}
.no-backend code{background:var(--bg4);padding:2px 7px;border-radius:5px;font-size:12px;color:var(--gd);font-family:monospace}
.setup-steps{display:flex;flex-direction:column;gap:7px;margin-top:12px}
.setup-step{display:flex;align-items:flex-start;gap:10px;padding:10px 14px;background:var(--bg3);border:1px solid var(--bd);border-radius:9px;font-size:13px;color:var(--tx2)}
.step-num{width:22px;height:22px;border-radius:50%;background:var(--or);color:#fff;font-size:11px;font-weight:800;display:flex;align-items:center;justify-content:center;flex-shrink:0}

/* MODAL */
.mbg{position:fixed;inset:0;z-index:50;background:rgba(0,0,0,0.72);backdrop-filter:blur(12px);display:flex;align-items:center;justify-content:center;padding:20px}
.modal{background:var(--bg2);border:1px solid var(--bd2);border-radius:22px;width:100%;max-width:640px;max-height:88vh;overflow-y:auto;position:relative;animation:mIn 0.3s cubic-bezier(0.34,1.56,0.64,1) both}
@keyframes mIn{from{opacity:0;transform:scale(0.91) translateY(22px)}to{opacity:1;transform:scale(1) translateY(0)}}
.mhero{padding:28px 28px 0;background:linear-gradient(180deg,var(--bg3),transparent);border-radius:22px 22px 0 0}
.mbody{padding:20px 28px 28px}
.mclose{position:absolute;top:14px;right:14px;width:32px;height:32px;border-radius:9px;background:var(--bg4);border:1px solid var(--bd);color:var(--tx2);cursor:pointer;font-size:18px;display:flex;align-items:center;justify-content:center;transition:all 0.18s;line-height:1}
.mclose:hover{background:var(--rd);color:#fff;border-color:var(--rd)}
.mco{font-size:12px;color:var(--or);font-weight:700;margin-bottom:6px;text-transform:uppercase;letter-spacing:0.3px}
.mtitle{font-weight:900;font-size:24px;letter-spacing:-0.5px;margin-bottom:12px;line-height:1.2}
.mbdgs{display:flex;gap:7px;flex-wrap:wrap;margin-bottom:20px}
.igrid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:20px}
.ibox{background:var(--bg3);border:1px solid var(--bd);border-radius:12px;padding:14px}
.ilbl{font-size:10px;color:var(--tx3);text-transform:uppercase;letter-spacing:1px;margin-bottom:5px;font-weight:700}
.ival{font-size:15px;font-weight:800}
.isub{font-size:11px;color:var(--tx3);margin-top:3px}
.mdlbl{font-size:11px;text-transform:uppercase;letter-spacing:1px;color:var(--tx3);font-weight:700;margin-bottom:8px}
.mddesc{font-size:13px;color:var(--tx2);line-height:1.75;margin-bottom:18px}
.mdtags{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:20px}
.btn-apply{width:100%;padding:14px;background:linear-gradient(135deg,var(--or),var(--bl));color:#fff;font-family:'Outfit',sans-serif;font-weight:900;font-size:15px;border:none;border-radius:12px;cursor:pointer;transition:all 0.2s;box-shadow:0 6px 22px rgba(255,107,53,0.3)}
.btn-apply:hover{transform:translateY(-2px);box-shadow:0 10px 30px rgba(255,107,53,0.4)}
.btn-sec{width:100%;padding:11px;margin-top:8px;background:transparent;color:var(--tx2);font-family:'Outfit',sans-serif;font-weight:500;font-size:14px;border:1px solid var(--bd);border-radius:12px;cursor:pointer;transition:all 0.2s}
.btn-sec:hover{border-color:var(--bd2);color:var(--tx)}
.btn-sec.g{border-color:rgba(0,229,160,0.3);color:var(--gr);background:rgba(0,229,160,0.05)}
.expired-warning{padding:12px 16px;background:rgba(255,77,109,0.08);border:1px solid rgba(255,77,109,0.2);border-radius:10px;font-size:13px;color:var(--rd);margin-bottom:16px;font-weight:500}

/* TRACKER */
.tw{padding:22px 28px}
.kanban{display:flex;gap:12px;overflow-x:auto;align-items:flex-start;padding-bottom:18px}
.kcol{min-width:210px;max-width:210px;background:var(--bg2);border:1px solid var(--bd);border-radius:14px;padding:12px;flex-shrink:0}
.kch{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}
.kcn{font-weight:800;font-size:12px;text-transform:uppercase;letter-spacing:0.5px}
.kcc{font-size:11px;background:var(--bg4);border:1px solid var(--bd);padding:2px 7px;border-radius:8px;color:var(--tx3)}
.kcard{background:var(--bg3);border:1px solid var(--bd);border-radius:10px;padding:11px;margin-bottom:8px;cursor:pointer;transition:all 0.18s}
.kcard:hover{border-color:var(--bd2);transform:translateY(-2px)}
.kct{font-weight:700;font-size:12.5px;margin-bottom:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.kcc2{font-size:11.5px;color:var(--tx3)}
.kfoot{display:flex;align-items:center;justify-content:space-between;margin-top:9px}
.kdate{font-size:11px;color:var(--tx3)}
.kmenu{position:relative}
.kmb{background:var(--bg4);border:1px solid var(--bd);border-radius:7px;padding:3px 8px;cursor:pointer;font-size:11px;color:var(--tx3);font-family:'Outfit',sans-serif}
.kmb:hover{color:var(--tx)}
.kdd{position:absolute;bottom:100%;right:0;background:var(--bg2);border:1px solid var(--bd2);border-radius:10px;overflow:hidden;min-width:130px;margin-bottom:4px;z-index:5;box-shadow:0 8px 24px rgba(0,0,0,0.5)}
.kddi{padding:8px 12px;font-size:12px;cursor:pointer;color:var(--tx2);transition:background 0.15s;border-bottom:1px solid var(--bd)}
.kddi:last-child{border-bottom:none}
.kddi:hover{background:var(--bg3);color:var(--tx)}
.kempty{text-align:center;padding:24px 8px;color:var(--tx3);font-size:12px}

/* AI */
.aw{padding:22px 28px;max-width:740px}
.ai-card{background:var(--bg2);border:1px solid var(--bd);border-radius:18px;overflow:hidden}
.ai-hd{padding:18px 22px;background:linear-gradient(135deg,rgba(255,107,53,0.08),rgba(91,94,244,0.08));border-bottom:1px solid var(--bd);display:flex;align-items:center;gap:12px}
.ai-av{width:42px;height:42px;border-radius:12px;flex-shrink:0;background:linear-gradient(135deg,var(--or),var(--bl));display:flex;align-items:center;justify-content:center;font-size:22px;box-shadow:0 4px 14px rgba(255,107,53,0.35)}
.ai-title{font-weight:900;font-size:15px}
.ai-sub{font-size:12px;color:var(--tx3);margin-top:2px}
.ai-msgs{padding:16px 22px;min-height:240px;max-height:400px;overflow-y:auto;display:flex;flex-direction:column;gap:11px}
.ai-m{max-width:88%;padding:11px 14px;border-radius:13px;font-size:13.5px;line-height:1.68;white-space:pre-wrap}
.ai-m.u{align-self:flex-end;background:linear-gradient(135deg,rgba(255,107,53,0.15),rgba(91,94,244,0.15));border:1px solid rgba(255,107,53,0.22);color:var(--tx)}
.ai-m.b{align-self:flex-start;background:var(--bg3);border:1px solid var(--bd);color:var(--tx2)}
.typing{display:flex;gap:5px;align-items:center;padding:2px 0}
.typing span{width:7px;height:7px;border-radius:50%;background:var(--or);animation:bounce 1.2s infinite}
.typing span:nth-child(2){animation-delay:0.2s}
.typing span:nth-child(3){animation-delay:0.4s}
@keyframes bounce{0%,80%,100%{transform:translateY(0)}40%{transform:translateY(-7px)}}
.ai-ps{padding:0 22px 12px;display:flex;flex-wrap:wrap;gap:6px}
.ai-pb{font-size:12px;padding:5px 11px;border-radius:8px;background:var(--bg3);border:1px solid var(--bd);color:var(--tx2);cursor:pointer;font-family:'Outfit',sans-serif;transition:all 0.15s}
.ai-pb:hover{border-color:var(--or);color:var(--or)}
.ai-ir{padding:13px 22px;border-top:1px solid var(--bd);display:flex;gap:8px;background:var(--bg3)}
.ai-i{flex:1;background:var(--bg2);border:1px solid var(--bd);border-radius:10px;padding:10px 14px;color:var(--tx);font-size:13.5px;font-family:'Outfit',sans-serif;outline:none;transition:border-color 0.2s}
.ai-i:focus{border-color:var(--or)}
.ai-i::placeholder{color:var(--tx3)}
.ai-sb{padding:0 18px;background:linear-gradient(135deg,var(--or),var(--bl));border:none;border-radius:10px;color:#fff;font-family:'Outfit',sans-serif;font-weight:800;font-size:13.5px;cursor:pointer;transition:all 0.2s;box-shadow:0 4px 12px rgba(255,107,53,0.3);display:flex;align-items:center;gap:6px}
.ai-sb:hover{transform:translateY(-1px)}
.ai-sb:disabled{opacity:0.45;cursor:not-allowed;transform:none}

/* SOURCES */
.srcw{padding:22px 28px}
.srcgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:11px}
.srcc{background:var(--bg2);border:1px solid var(--bd);border-radius:13px;padding:16px;display:flex;align-items:center;gap:12px;transition:all 0.2s}
.srcc:hover{border-color:var(--bd2);transform:translateY(-2px)}
.srci{font-size:26px;width:42px;text-align:center;flex-shrink:0}
.srcn{font-weight:800;font-size:14px;margin-bottom:3px}
.srcl{font-size:11px;color:var(--tx3)}
.srck{font-size:11px;font-weight:700;margin-top:3px}
.srck.ok{color:var(--bl2)}
.srck.err{color:var(--rd)}
.srcst{display:flex;align-items:center;gap:5px;font-size:12px;font-weight:700;margin-left:auto;flex-shrink:0}
.srcst.live{color:var(--gr)}.srcst.off{color:var(--rd)}
.srcd{width:8px;height:8px;border-radius:50%;flex-shrink:0}
.srcd.live{background:var(--gr);box-shadow:0 0 8px var(--gr);animation:blink 2s infinite}
.srcd.off{background:var(--rd)}

/* COUNTRIES */
.ctw{padding:22px 28px}
.ctgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px;margin-top:16px}
.ctcard{background:var(--bg2);border:1px solid var(--bd);border-radius:13px;padding:15px;display:flex;flex-direction:column;gap:6px;transition:all 0.2s}
.ctcard:hover{border-color:rgba(255,209,102,0.3);transform:translateY(-3px);box-shadow:0 8px 24px rgba(0,0,0,0.3)}
.ctfl{font-size:32px}
.ctn{font-weight:800;font-size:13.5px}
.ctr{font-size:12px;color:var(--gd);font-weight:700}
.ctj{font-size:11px;color:var(--tx3)}
.ctv{font-size:11px;color:var(--gr);font-weight:600}

.sh2{margin-bottom:16px}
.sh2 h2{font-weight:900;font-size:20px;letter-spacing:-0.3px;margin-bottom:4px}
.sh2 h2 span{color:var(--or)}
.sh2 p{font-size:13px;color:var(--tx3)}
.notice{margin:12px 28px;padding:12px 16px;background:rgba(0,229,160,0.07);border:1px solid rgba(0,229,160,0.2);border-radius:11px;font-size:13px;color:var(--tx2);display:flex;align-items:flex-start;gap:8px;line-height:1.55}
.notice.warn{background:rgba(255,209,102,0.07);border-color:rgba(255,209,102,0.22)}
.notice span.ico{flex-shrink:0;font-size:15px}

@keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
.fi{animation:fadeIn 0.3s ease both}
`;

const COUNTRIES = [
  {code:"US",name:"United States",flag:"🇺🇸",cur:"USD",rate:83,visa:true},
  {code:"GB",name:"United Kingdom",flag:"🇬🇧",cur:"GBP",rate:105,visa:true},
  {code:"DE",name:"Germany",flag:"🇩🇪",cur:"EUR",rate:90,visa:true},
  {code:"NL",name:"Netherlands",flag:"🇳🇱",cur:"EUR",rate:90,visa:true},
  {code:"CA",name:"Canada",flag:"🇨🇦",cur:"CAD",rate:61,visa:true},
  {code:"AU",name:"Australia",flag:"🇦🇺",cur:"AUD",rate:54,visa:true},
  {code:"SG",name:"Singapore",flag:"🇸🇬",cur:"SGD",rate:62,visa:true},
  {code:"AE",name:"UAE",flag:"🇦🇪",cur:"AED",rate:22.6,visa:true},
  {code:"IE",name:"Ireland",flag:"🇮🇪",cur:"EUR",rate:90,visa:true},
  {code:"CH",name:"Switzerland",flag:"🇨🇭",cur:"CHF",rate:93,visa:true},
  {code:"SE",name:"Sweden",flag:"🇸🇪",cur:"SEK",rate:8,visa:true},
  {code:"NO",name:"Norway",flag:"🇳🇴",cur:"NOK",rate:7.8,visa:true},
  {code:"DK",name:"Denmark",flag:"🇩🇰",cur:"DKK",rate:12,visa:true},
  {code:"FR",name:"France",flag:"🇫🇷",cur:"EUR",rate:90,visa:true},
  {code:"FI",name:"Finland",flag:"🇫🇮",cur:"EUR",rate:90,visa:true},
  {code:"PT",name:"Portugal",flag:"🇵🇹",cur:"EUR",rate:90,visa:true},
  {code:"NZ",name:"New Zealand",flag:"🇳🇿",cur:"NZD",rate:51,visa:true},
  {code:"JP",name:"Japan",flag:"🇯🇵",cur:"JPY",rate:0.55,visa:true},
  {code:"ES",name:"Spain",flag:"🇪🇸",cur:"EUR",rate:90,visa:true},
  {code:"REMOTE",name:"Remote / Global",flag:"🌍",cur:"USD",rate:83,visa:false},
];
const CMAP = Object.fromEntries(COUNTRIES.map(c=>[c.code,c]));
const KCOLS = ["Saved","Applied","Screening","Interview","Offer","Rejected"];
const KCOLORS = {Saved:"#8890bb",Applied:"#5b5ef4",Screening:"#ffd166",Interview:"#ff6b35",Offer:"#00e5a0",Rejected:"#ff4d6d"};

function timeAgo(d){
  if(!d)return"";
  try{
    const ms=Date.now()-new Date(d).getTime();
    const h=Math.floor(ms/3600000);
    if(h<1)return"<1h ago";
    if(h<24)return`${h}h ago`;
    const day=Math.floor(h/24);
    if(day<30)return`${day}d ago`;
    return`${Math.floor(day/30)}mo ago`;
  }catch{return"";}
}

function guessType(co=""){
  const c=co.toLowerCase();
  const big=["google","microsoft","amazon","apple","meta","netflix","uber","airbnb","stripe","shopify","atlassian","salesforce","oracle","ibm","sap","adobe","cloudflare","figma","spotify","booking","zalando","adyen","n26","revolut","wise","klarna","monzo","canva"];
  if(big.some(b=>c.includes(b)))return"MNC";
  return"Startup";
}

async function askAI(msgs,jobs){
  const sys=`You are a job search assistant for an Indian fresher (0-1yr) targeting Software and Data Analyst roles internationally. There are ${jobs.length} live-scraped real jobs in the app right now from RemoteOK, Arbeitnow, Remotive, Himalayas, WeWorkRemotely, FindWork, TheMuse and more. Sample jobs: ${jobs.slice(0,8).map(j=>`${j.title}@${j.company}(${j.countryCode})`).join("; ")}. Currencies: 1USD=₹83,1GBP=₹105,1EUR=₹90,1SGD=₹62,1AED=₹22.6. Be concise, specific, actionable. Max 4 sentences.`;
  const r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:800,system:sys,messages:msgs.map(m=>({role:m.role==="user"?"user":"assistant",content:m.text}))})});
  const d=await r.json();
  return d.content?.[0]?.text||"Sorry, try again.";
}

export default function App(){
  const [nav,setNav]=useState("jobs");
  const [jobs,setJobs]=useState([]);
  const [meta,setMeta]=useState(null);
  const [loading,setLoading]=useState(true);
  const [loadSteps,setLoadSteps]=useState([]);
  const [backendOk,setBackendOk]=useState(null);
  const [error,setError]=useState(null);
  const [search,setSearch]=useState("");
  const [fv,setFv]=useState(false);
  const [fr,setFr]=useState(false);
  const [frem,setFrem]=useState(false);
  const [fExpired,setFExpired]=useState(false);
  const [sort,setSort]=useState("newest");
  const [sel,setSel]=useState(null);
  const [tracker,setTracker]=useState({Saved:[],Applied:[],Screening:[],Interview:[],Offer:[],Rejected:[]});
  const [aiMsgs,setAiMsgs]=useState([{role:"bot",text:`👋 Hi! I'm your AI job search assistant for Indian freshers going global.\n\nThe backend is scraping live jobs from 10+ boards: RemoteOK, Arbeitnow, Remotive, Himalayas, WeWorkRemotely, FindWork, TheMuse and more.\n\nAsk me anything — visa routes, salary comparisons, best countries, cold emailing, anything!`}]);
  const [aiIn,setAiIn]=useState("");
  const [aiLoad,setAiLoad]=useState(false);
  const aiRef=useRef(null);
  const stepTimers=useRef([]);

  const SCRAPER_STEPS=[
    "Connecting to RemoteOK…",
    "Scraping Arbeitnow (EU visa jobs)…",
    "Fetching Remotive…",
    "Fetching Himalayas…",
    "Scraping WeWorkRemotely…",
    "Fetching FindWork…",
    "Scraping TheMuse…",
    "Fetching Jobicy…",
    "Scraping Relocate.me…",
    "Deduplicating & filtering…",
  ];

  const animateSteps=()=>{
    setLoadSteps([]);
    stepTimers.current.forEach(clearTimeout);
    stepTimers.current=[];
    SCRAPER_STEPS.forEach((s,i)=>{
      const t1=setTimeout(()=>setLoadSteps(p=>[...p,{txt:s,done:false}]),i*600);
      const t2=setTimeout(()=>setLoadSteps(p=>p.map((x,xi)=>xi===i?{...x,done:true}:x)),(i+1)*600);
      stepTimers.current.push(t1,t2);
    });
  };

  const fetchJobs=useCallback(async(force=false)=>{
    setLoading(true);setError(null);animateSteps();
    try{
      if(force){
        await fetch(`${API}/refresh`,{method:"POST"}).catch(()=>{});
      }
      const params=new URLSearchParams();
      if(search)params.set("search",search);
      if(fv)params.set("visa","true");
      if(fr)params.set("relocation","true");
      if(frem)params.set("remote","true");
      if(!fExpired)params.set("status","active");
      params.set("sort",sort);
      const r=await fetch(`${API}/jobs?${params}`);
      if(!r.ok)throw new Error(`API error ${r.status}`);
      const data=await r.json();
      setJobs(data.jobs||[]);
      setMeta(data.meta||null);
      setBackendOk(true);
    }catch(e){
      setBackendOk(false);
      setError(e.message);
      setJobs([]);
    }
    setLoading(false);
  },[search,fv,fr,frem,fExpired,sort]);

  useEffect(()=>{fetchJobs();},[]);

  // Re-fetch when filters change (debounced for search)
  const debounceRef=useRef(null);
  useEffect(()=>{
    if(!loading){
      clearTimeout(debounceRef.current);
      debounceRef.current=setTimeout(()=>fetchJobs(),search?500:0);
    }
  },[search,fv,fr,frem,fExpired,sort]);

  useEffect(()=>{if(aiRef.current)aiRef.current.scrollTop=aiRef.current.scrollHeight;},[aiMsgs]);

  const totalTracked=Object.values(tracker).flat().length;
  const interviews=tracker.Interview.length+tracker.Offer.length;
  const visaCount=jobs.filter(j=>j.visaSponsorship).length;
  const remoteCount=jobs.filter(j=>j.remote).length;
  const expiredCount=jobs.filter(j=>j.status==="expired").length;

  const saveJob=(job,col="Saved")=>{
    setTracker(p=>{
      if(Object.values(p).flat().find(j=>j.id===job.id))return p;
      return{...p,[col]:[...p[col],{...job,savedDate:new Date().toLocaleDateString("en-IN")}]};
    });
    setSel(null);
  };
  const moveJob=(job,from,to)=>setTracker(p=>({...p,[from]:p[from].filter(j=>j.id!==job.id),[to]:[...p[to],job]}));

  const sendAI=async()=>{
    if(!aiIn.trim()||aiLoad)return;
    const msg=aiIn.trim();setAiIn("");
    const next=[...aiMsgs,{role:"user",text:msg}];
    setAiMsgs(next);setAiLoad(true);
    try{const r=await askAI(next.map(m=>({role:m.role==="user"?"user":"assistant",text:m.text})),jobs);setAiMsgs(m=>[...m,{role:"bot",text:r}]);}
    catch{setAiMsgs(m=>[...m,{role:"bot",text:"Connection issue. Please try again."}]);}
    setAiLoad(false);
  };

  const sourceStatus=meta?.sourceStatus||{};
  const sourceEntries=Object.entries(sourceStatus);

  return(<>
    <style>{CSS}</style>
    <div className="shell">
      {/* SIDEBAR */}
      <aside className="sb">
        <div className="sb-top">
          <div className="sb-logo"><div className="sb-ico">⚡</div><div className="sb-name">HuntGlobal</div></div>
          <div className="sb-tag">International career portal · India-friendly</div>
          <div className="live-pill"><div className="live-dot"/><div className="live-txt">{loading?"Scraping live…":backendOk===false?"Backend offline":`${jobs.length} live jobs`}</div></div>
        </div>
        <div className="sb-sec">Main</div>
        {[{id:"jobs",ico:"💼",label:"Job Board",badge:jobs.length||null},{id:"tracker",ico:"📊",label:"My Tracker",badge:totalTracked||null,bc:"b"},{id:"ai",ico:"🤖",label:"AI Assistant"}].map(n=>(
          <div key={n.id} className={`nb ${nav===n.id?"on":""}`} onClick={()=>setNav(n.id)}>
            <span className="nb-ico">{n.ico}</span>{n.label}
            {n.badge?<span className={`nb-badge ${n.bc||""}`}>{n.badge}</span>:null}
          </div>
        ))}
        <div className="sb-sec">Info</div>
        {[{id:"sources",ico:"🔄",label:"Job Sources"},{id:"countries",ico:"🌍",label:"Target Countries"}].map(n=>(
          <div key={n.id} className={`nb ${nav===n.id?"on":""}`} onClick={()=>setNav(n.id)}>
            <span className="nb-ico">{n.ico}</span>{n.label}
          </div>
        ))}
        <div className="sb-foot"><div className="ind-pill"><span style={{fontSize:21}}>🇮🇳</span><div><div className="ind-n">Indian Fresher</div><div className="ind-s">Software · Data · 0–1 yr</div></div></div></div>
      </aside>

      <main className="main">
        {/* ══ JOB BOARD ══ */}
        {nav==="jobs"&&<div className="fi">
          <div className="topbar">
            <div><div className="tb-title">Global <span>Job Board</span></div><div className="tb-sub">Live scraped · 10+ sources · Expired/Active labels</div></div>
            <div className="srch-wrap">
              <svg className="srch-ico" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
              <input className="srch-input" placeholder="Role, company, skill, location…" value={search} onChange={e=>setSearch(e.target.value)}/>
              {search&&<button className="srch-clear" onClick={()=>setSearch("")}>×</button>}
            </div>
            <button className={`rbtn ${loading?"spin":""}`} onClick={()=>fetchJobs(true)} disabled={loading}>
              <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
              {loading?"Scraping…":"Refresh Jobs"}
            </button>
          </div>

          {/* Backend offline */}
          {backendOk===false&&<div className="no-backend">
            <h3>⚠️ Backend Not Running</h3>
            <p>The live scraper backend needs to be running on your computer. This app has two parts:</p>
            <div className="setup-steps">
              <div className="setup-step"><div className="step-num">1</div><div><strong>Download</strong> the full project zip below, then open a terminal</div></div>
              <div className="setup-step"><div className="step-num">2</div><div>Run: <code>cd huntglobal/backend && npm install && node server.js</code></div></div>
              <div className="setup-step"><div className="step-num">3</div><div>Open <code>frontend/index.html</code> OR run <code>npm run dev</code> in the frontend folder</div></div>
              <div className="setup-step"><div className="step-num">4</div><div>The backend will scrape <strong>10 real job boards</strong> and show live results instantly</div></div>
            </div>
          </div>}

          {/* Scraper status */}
          {sourceEntries.length>0&&!loading&&<div className="scraper-bar">
            <div className="scraper-bar-title">Scrapers</div>
            <div className="scraper-pills">
              {sourceEntries.map(([name,s])=>(
                <div key={name} className={`scraper-pill ${s.ok?"ok":"err"}`}>
                  <div className={`pill-dot ${s.ok?"ok":"err"}`}/>
                  {name} {s.ok?`(${s.count})`:""} 
                </div>
              ))}
            </div>
            {meta?.cachedAt&&<div className="scraper-updated">Updated {timeAgo(meta.cachedAt)}</div>}
          </div>}

          <div className="stats">
            <div className="sbox"><div className="snum or">{loading?"…":jobs.length}</div><div className="slbl">Live Jobs</div><div className="schip or">Real-time scraped</div></div>
            <div className="sbox"><div className="snum gr">{loading?"…":visaCount}</div><div className="slbl">Visa Sponsored</div><div className="schip gr">Sponsor you</div></div>
            <div className="sbox"><div className="snum bl">{loading?"…":remoteCount}</div><div className="slbl">Remote Roles</div><div className="schip bl">Work from India</div></div>
            <div className="sbox"><div className="snum rd">{loading?"…":expiredCount}</div><div className="slbl">Expired Listings</div><div className="schip rd">Hidden by default</div></div>
          </div>

          <div className="fbar">
            <button className={`fc ${fv?"on g":""}`} onClick={()=>setFv(v=>!v)}>✅ Visa</button>
            <button className={`fc ${fr?"on":""}`} onClick={()=>setFr(v=>!v)}>✈️ Relocation</button>
            <button className={`fc ${frem?"on b":""}`} onClick={()=>setFrem(v=>!v)}>🏠 Remote</button>
            <button className={`fc ${fExpired?"on rd":""}`} onClick={()=>setFExpired(v=>!v)}>💀 Show Expired</button>
            {(fv||fr||frem||fExpired)&&<button className="fc" onClick={()=>{setFv(false);setFr(false);setFrem(false);setFExpired(false);}}>✕ Clear</button>}
            <div className="results-count">{loading?"…":`${jobs.length} results`}</div>
            <select className="sort-sel" value={sort} onChange={e=>setSort(e.target.value)}>
              <option value="newest">Newest First</option>
              <option value="salary">Highest Salary</option>
            </select>
          </div>

          <div className="jw">
            {loading?(
              <div className="loading-wrap">
                <div className="lring"/>
                <div className="ltitle">Scraping 10+ job boards live…</div>
                <div className="lsteps">
                  {loadSteps.map((s,i)=>(
                    <div key={i} className={`lstep ${s.done?"done":""}`} style={{animationDelay:`${i*0.05}s`}}>
                      <div className="lstep-dot"/> {s.txt}
                    </div>
                  ))}
                </div>
              </div>
            ):jobs.length===0?(
              <div className="ew">
                <div className="eico">{backendOk===false?"🔌":"🔭"}</div>
                <div className="etitle">{backendOk===false?"Backend needed":"No results found"}</div>
                <div className="esub">{backendOk===false?"Start the backend server to see live scraped jobs":"Try clearing your filters or refreshing"}</div>
                {backendOk!==false&&<button className="retry-btn" onClick={()=>fetchJobs(true)}>🔄 Refresh</button>}
              </div>
            ):(
              <div className="jgrid">{jobs.map((j,i)=><JobCard key={j.id} job={j} i={i} onClick={()=>setSel(j)}/>)}</div>
            )}
          </div>
        </div>}

        {/* ══ TRACKER ══ */}
        {nav==="tracker"&&<div className="fi">
          <div className="topbar"><div><div className="tb-title">Application <span>Tracker</span></div><div className="tb-sub">{totalTracked} tracked · {interviews} active interviews</div></div></div>
          <div className="tw">
            <div className="sh2"><h2>Your <span>Pipeline</span></h2><p>Save jobs and drag them through stages</p></div>
            {totalTracked===0?(
              <div className="ew"><div className="eico">🗂️</div><div className="etitle">Nothing tracked yet</div><div className="esub">Open any job → "Save to Tracker" or "Mark as Applied"</div></div>
            ):(
              <div className="kanban">
                {KCOLS.map(col=>(
                  <div className="kcol" key={col}>
                    <div className="kch"><span className="kcn" style={{color:KCOLORS[col]}}>{col}</span><span className="kcc">{tracker[col].length}</span></div>
                    {tracker[col].length===0?<div className="kempty">📭 Empty</div>:tracker[col].map(j=><KCard key={j.id} job={j} col={col} onMove={moveJob}/>)}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>}

        {/* ══ AI ══ */}
        {nav==="ai"&&<div className="fi">
          <div className="topbar"><div className="tb-title">AI <span>Assistant</span></div></div>
          <div className="aw">
            <div className="sh2"><h2>Job Search <span>AI</span></h2><p>Powered by Claude · Built for Indian freshers going global</p></div>
            <div className="ai-card">
              <div className="ai-hd"><div className="ai-av">🤖</div><div><div className="ai-title">HuntGlobal AI</div><div className="ai-sub">Visa routes · Salary info · Strategy · Country guide</div></div></div>
              <div className="ai-msgs" ref={aiRef}>
                {aiMsgs.map((m,i)=><div key={i} className={`ai-m ${m.role==="user"?"u":"b"}`}>{m.text}</div>)}
                {aiLoad&&<div className="ai-m b"><div className="typing"><span/><span/><span/></div></div>}
              </div>
              <div className="ai-ps">
                {["Best countries for freshers?","EU Blue Card guide?","Salary: Germany vs UK?","Easiest visa for Indians?","Write cold email template","Which companies sponsor H1B?"].map(q=>(
                  <button key={q} className="ai-pb" onClick={()=>setAiIn(q)}>{q}</button>
                ))}
              </div>
              <div className="ai-ir">
                <input className="ai-i" placeholder="Ask anything about your global job search…" value={aiIn} onChange={e=>setAiIn(e.target.value)} onKeyDown={e=>e.key==="Enter"&&sendAI()}/>
                <button className="ai-sb" onClick={sendAI} disabled={aiLoad||!aiIn.trim()}>
                  Send <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                </button>
              </div>
            </div>
          </div>
        </div>}

        {/* ══ SOURCES ══ */}
        {nav==="sources"&&<div className="fi">
          <div className="topbar"><div className="tb-title">Scraper <span>Sources</span></div></div>
          <div className="srcw">
            <div className="sh2"><h2>Live <span>Job Boards</span></h2><p>The backend scrapes all of these every 15 minutes automatically</p></div>
            <div className="notice"><span className="ico">⚡</span><div>Every source is scraped by the Node.js backend using real HTTP requests. CORS doesn't apply server-side, so all 10 sources work fully. Results are cached for 15 minutes and refreshed automatically.</div></div>
            <div className="srcgrid" style={{marginTop:16}}>
              {[
                {n:"RemoteOK",ico:"🌐",desc:"Public API · No auth",url:"https://remoteok.com",jobs:"40+ remote dev jobs"},
                {n:"Arbeitnow",ico:"🇪🇺",desc:"EU jobs API · Visa flags",url:"https://arbeitnow.com",jobs:"40+ EU visa jobs"},
                {n:"Remotive",ico:"🚀",desc:"Public API · Remote roles",url:"https://remotive.com",jobs:"30+ remote jobs"},
                {n:"Himalayas",ico:"🏔️",desc:"Public API · Salary data",url:"https://himalayas.app",jobs:"30+ remote jobs"},
                {n:"WeWorkRemotely",ico:"🏠",desc:"JSON feed · Global",url:"https://weworkremotely.com",jobs:"25+ remote jobs"},
                {n:"FindWork.dev",ico:"🔍",desc:"Public API · International",url:"https://findwork.dev",jobs:"30+ global jobs"},
                {n:"The Muse",ico:"💡",desc:"Public API · Entry level",url:"https://themuse.com",jobs:"30+ entry level"},
                {n:"Jobicy",ico:"📋",desc:"Public API · Remote",url:"https://jobicy.com",jobs:"30+ remote jobs"},
                {n:"Relocate.me",ico:"✈️",desc:"Scrape · Visa+reloc",url:"https://relocate.me",jobs:"20+ relocation jobs"},
                {n:"AuthenticJobs",ico:"🎯",desc:"Public API · Creative tech",url:"https://authenticjobs.com",jobs:"20+ tech jobs"},
              ].map(s=>{
                const ss=sourceStatus[s.n];
                return(<div className="srcc" key={s.n}>
                  <div className="srci">{s.ico}</div>
                  <div style={{flex:1}}>
                    <div className="srcn">{s.n}</div>
                    <div className="srcl">{s.desc}</div>
                    <div className={`srck ${ss?(ss.ok?"ok":"err"):"ok"}`}>{ss?`${ss.ok?`✅ ${ss.count} jobs loaded`:`❌ Failed: ${ss.error||"error"}`}`:s.jobs}</div>
                  </div>
                  <div className={`srcst ${!ss||ss.ok?"live":"off"}`}><div className={`srcd ${!ss||ss.ok?"live":"off"}`}/>{!ss?"API":""+ss.ok?"Live":"Down"}</div>
                </div>);
              })}
            </div>
          </div>
        </div>}

        {/* ══ COUNTRIES ══ */}
        {nav==="countries"&&<div className="fi">
          <div className="topbar"><div className="tb-title">Target <span>Countries</span></div></div>
          <div className="ctw">
            <div className="sh2"><h2>High-Value <span>Markets</span></h2><p>Only countries where your rupee value multiplies massively</p></div>
            <div className="notice warn"><span className="ico">🇮🇳</span><div>A ₹80L salary in Germany = €90K. Same purchasing power in India = ~₹2Cr. Going international as a fresher is the highest-ROI career decision you can make in 2025.</div></div>
            <div className="ctgrid">
              {COUNTRIES.map(c=>{
                const cnt=jobs.filter(j=>j.countryCode===c.code).length;
                return(<div className="ctcard" key={c.code}><div className="ctfl">{c.flag}</div><div className="ctn">{c.name}</div><div className="ctr">1 {c.cur} = ₹{c.rate}</div><div className="ctj">{cnt} jobs live</div>{c.visa&&<div className="ctv">✅ Visa route available</div>}</div>);
              })}
            </div>
          </div>
        </div>}
      </main>
    </div>

    {/* JOB MODAL */}
    {sel&&<div className="mbg" onClick={()=>setSel(null)}>
      <div className="modal fi" onClick={e=>e.stopPropagation()}>
        <button className="mclose" onClick={()=>setSel(null)}>×</button>
        <div className="mhero">
          <div className="mco">{sel.source} · {guessType(sel.company)}</div>
          <div className="mtitle">{sel.title}</div>
          <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:16}}>
            <div className="coav" style={{width:48,height:48}}>{sel.companyLogo?<img src={sel.companyLogo} alt="" onError={e=>e.target.style.display="none"}/>:"🏢"}</div>
            <div><div style={{fontWeight:800,fontSize:15}}>{sel.company}</div><div style={{fontSize:12,color:"var(--tx3)",marginTop:3}}>{sel.location}</div></div>
            <div style={{marginLeft:"auto",display:"flex",flexDirection:"column",alignItems:"flex-end",gap:4}}>
              <span style={{fontSize:28}}>{CMAP[sel.countryCode]?.flag||"🌍"}</span>
              {sel.status==="expired"&&<span style={{fontSize:11,fontWeight:800,color:"var(--rd)",background:"rgba(255,77,109,0.1)",padding:"2px 8px",borderRadius:5,border:"1px solid rgba(255,77,109,0.2)"}}>⚠️ EXPIRED</span>}
            </div>
          </div>
          <div className="mbdgs">
            {sel.visaSponsorship&&<span className="bdg bdg-v">✅ Visa Sponsored</span>}
            {sel.relocation&&<span className="bdg bdg-r">✈️ Relocation</span>}
            {sel.remote&&<span className="bdg bdg-rem">🏠 Remote</span>}
            {sel.indiansAccepted&&<span className="bdg bdg-in">🇮🇳 Indians Welcome</span>}
          </div>
        </div>
        <div className="mbody">
          {sel.status==="expired"&&<div className="expired-warning">⚠️ This listing may have expired. The apply link may no longer work — check the company careers page directly.</div>}
          <div className="igrid">
            <div className="ibox"><div className="ilbl">Salary</div><div className="ival" style={{color:"var(--gr)"}}>{sel.salary||"Not disclosed"}</div><div className="isub">{sel.inrSalary||"Check listing"}</div></div>
            <div className="ibox"><div className="ilbl">Country</div><div className="ival">{CMAP[sel.countryCode]?.name||sel.location}</div><div className="isub" style={{color:"var(--gd)"}}>1 {CMAP[sel.countryCode]?.cur||"USD"} = ₹{CMAP[sel.countryCode]?.rate||83}</div></div>
          </div>
          {sel.description&&<><div className="mdlbl">About</div><div className="mddesc">{sel.description}</div></>}
          {(sel.tags||[]).length>0&&<><div className="mdlbl">Skills</div><div className="mdtags">{sel.tags.map(t=><span key={t} className="tag">{t}</span>)}</div></>}
          <div className="mdlbl">Posted</div>
          <div style={{fontSize:13,color:"var(--tx2)",marginBottom:18}}>{sel.postedAt?new Date(sel.postedAt).toLocaleDateString("en-IN",{year:"numeric",month:"long",day:"numeric"}):"Unknown"} ({timeAgo(sel.postedAt)})</div>
          <a href={sel.url} target="_blank" rel="noreferrer" style={{textDecoration:"none"}}><button className="btn-apply">🚀 Apply Now — Opens Real Listing</button></a>
          <button className="btn-sec" onClick={()=>saveJob(sel,"Saved")}>📌 Save to Tracker</button>
          <button className="btn-sec g" onClick={()=>saveJob(sel,"Applied")}>✅ Mark as Applied</button>
        </div>
      </div>
    </div>}
  </>);
}

function JobCard({job,i,onClick}){
  const c=CMAP[job.countryCode];
  const expired=job.status==="expired";
  return(
    <div className={`jcard ${expired?"expired-card":""}`} style={{animationDelay:`${Math.min(i,20)*0.035}s`}} onClick={onClick}>
      {expired&&<div className="expired-tag">⚠️ EXPIRED</div>}
      <div className="card-src">{job.source}</div>
      <div className="ctop">
        <div className="coav">
          {job.companyLogo?<img src={job.companyLogo} alt="" onError={e=>e.target.style.display="none"}/>:"🏢"}
        </div>
        <div className="cinfo">
          <div className="jtitle">{job.title}</div>
          <div className="jco-row">
            <span>{job.company}</span>
            <span className={`jtype t-${guessType(job.company)==="MNC"?"mnc":"st"}`}>{guessType(job.company)}</span>
          </div>
        </div>
      </div>
      {(job.tags||[]).length>0&&<div className="tags-row">{job.tags.slice(0,4).map(t=><span key={t} className="tag">{t}</span>)}</div>}
      <div className="bdg-row">
        {job.visaSponsorship&&<span className="bdg bdg-v">✅ Visa</span>}
        {job.relocation&&<span className="bdg bdg-r">✈️ Reloc</span>}
        {job.remote&&<span className="bdg bdg-rem">🏠 Remote</span>}
        {job.indiansAccepted&&<span className="bdg bdg-in">🇮🇳</span>}
      </div>
      <div className="jfooter">
        <div className="cblock">
          <div className="cflag">{c?.flag||"🌍"}</div>
          <div>
            <div className="cloc">{c?.name||job.location||"Global"}</div>
            {c&&<div className="crate">1 {c.cur}=₹{c.rate}</div>}
          </div>
        </div>
        <div>
          {job.salary?<><div className="salv">{job.salary}</div>{job.inrSalary&&<div className="salinr">{job.inrSalary}</div>}</>:<div className="salv" style={{fontSize:12,color:"var(--tx3)"}}>See listing</div>}
          <div className="posted-ago">{timeAgo(job.postedAt)}</div>
        </div>
      </div>
    </div>
  );
}

function KCard({job,col,onMove}){
  const [open,setOpen]=useState(false);
  return(
    <div className="kcard">
      <div className="kct">{job.title}</div>
      <div className="kcc2">{job.company}</div>
      <div className="kfoot">
        <div className="kdate">{job.savedDate}</div>
        <div className="kmenu">
          <button className="kmb" onClick={e=>{e.stopPropagation();setOpen(o=>!o)}}>Move ▾</button>
          {open&&<div className="kdd">{KCOLS.filter(c=>c!==col).map(c=><div key={c} className="kddi" style={{color:KCOLORS[c]}} onClick={e=>{e.stopPropagation();onMove(job,col,c);setOpen(false);}}>→ {c}</div>)}</div>}
        </div>
      </div>
    </div>
  );
}
