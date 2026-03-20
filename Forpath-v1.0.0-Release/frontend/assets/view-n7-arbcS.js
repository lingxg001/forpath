import{d as T,o as j,c as u,b as a,e as t,w as s,t as r,j as n,s as g,C as A,r as i,R as E,a as p,f as d,a2 as F,a9 as R,bs as S,ad as V,ai as q,A as H,aL as O,u as W,E as b,_ as $}from"./index-Bu5iGSs5.js";const G={class:"document-view-page"},J={class:"page-header"},K={class:"header-content"},Q={class:"cnas-notice-bar"},U={class:"action-bar"},X={class:"document-header-card"},Y={class:"header-main"},Z={class:"document-title"},tt={class:"document-meta"},et={class:"meta-item"},st={class:"meta-item"},at={class:"meta-item"},ot={class:"document-content-card"},nt={key:0,class:"loading-wrapper"},lt={key:1,class:"error-wrapper"},it={key:2,class:"error-wrapper"},dt=["innerHTML"],ct=T({__name:"view",setup(ut){const w=E(),v=W(),_=g(!0),h=g(!1),f=g(""),o=A({title:"",category:"",author:"",date:"",status:"draft",content:""}),D={1:{title:"质量手册",category:"一级文件",author:"质量管理组",date:"2024-01-15",status:"draft",content:`
      <h1>1. 前言</h1>
      <p>本质量手册依据CNAS-CL02:2023《医学实验室质量和能力认可准则》编制，是实验室质量管理体系的纲领性文件。</p>
      
      <h1>2. 范围</h1>
      <p>本手册适用于实验室质量管理体系的建立、实施和持续改进，涵盖所有检验检测活动。</p>
      
      <h1>3. 质量方针</h1>
      <p>准确、及时、优质、创新</p>
      
      <h1>4. 质量目标</h1>
      <p>检验报告准确率 ≥ 99.5%，客户满意度 ≥ 95%</p>
    `},11:{title:"质量方针和目标",category:"二级文件",author:"质量主管",date:"2024-01-20",status:"published",content:`
      <h1>1. 质量方针</h1>
      <p>坚持"准确、及时、优质、创新"的质量方针，为患者和临床提供高质量的检验服务。</p>
      
      <h1>2. 质量目标</h1>
      <h2>2.1 检验质量目标</h2>
      <ul>
        <li>室内质控开展率：100%</li>
        <li>室间质评参加率：100%</li>
        <li>室间质评合格率：≥ 95%</li>
      </ul>
      
      <h2>2.2 服务质量目标</h2>
      <ul>
        <li>检验报告及时率：≥ 98%</li>
        <li>客户投诉处理率：100%</li>
        <li>客户满意度：≥ 95%</li>
      </ul>
    `},12:{title:"管理体系文件",category:"二级文件",author:"质量主管",date:"2024-02-01",status:"draft",content:"<p>管理体系文件结构说明...</p>"},2:{title:"程序文件",category:"一级文件",author:"质量管理组",date:"2024-01-25",status:"draft",content:"<p>程序文件总览...</p>"},21:{title:"人员管理程序",category:"二级文件",author:"人力资源部",date:"2024-02-10",status:"published",content:`
      <h1>1. 目的</h1>
      <p>规范实验室人员管理，确保人员能力和资质满足工作要求。</p>
      
      <h1>2. 范围</h1>
      <p>适用于实验室所有技术人员和管理人员。</p>
      
      <h1>3. 职责</h1>
      <ul>
        <li>实验室主任：负责人力资源总体规划</li>
        <li>质量主管：负责人员培训和资质管理</li>
        <li>技术主管：负责技术能力评价</li>
      </ul>
      
      <h1>4. 程序要求</h1>
      <h2>4.1 人员资质要求</h2>
      <p>所有检验人员应具备相应专业学历和资格证书...</p>
    `},22:{title:"设备管理程序",category:"二级文件",author:"设备管理员",date:"2024-02-15",status:"draft",content:"<p>设备管理程序内容...</p>"}},y=()=>{v.push("/document/hierarchy")},C=async()=>{_.value=!0,h.value=!1;const m=w.query.id;if(f.value=m,!m){_.value=!1,h.value=!0;return}setTimeout(()=>{const e=D[m];e?Object.assign(o,e):Object.assign(o,{title:"",category:"",author:"",date:"",status:"draft",content:""}),_.value=!1},500)},x=()=>{if(!f.value){b.warning("文档ID不存在");return}v.push({path:"/document/edit",query:{id:f.value}})},z=()=>{window.print()},I=()=>{b.info("PDF导出功能开发中...")};return j(()=>{C()}),(m,e)=>{const l=i("el-icon"),c=i("el-button"),L=i("el-alert"),N=i("el-tag"),B=i("el-skeleton"),M=i("Warning"),k=i("el-empty"),P=i("DocumentDelete");return p(),u("div",G,[a("div",J,[a("div",K,[t(c,{type:"primary",text:"",class:"back-btn",onClick:y},{default:s(()=>[t(l,null,{default:s(()=>[t(d(F))]),_:1}),e[0]||(e[0]=n(" 返回文档体系 ",-1))]),_:1}),e[1]||(e[1]=a("h1",{class:"page-title"},"文档查看",-1))])]),a("div",Q,[t(L,{type:"info",closable:!1,"show-icon":""},{title:s(()=>[...e[2]||(e[2]=[a("span",{class:"cnas-title"},"CNAS-CL02:2023 医学实验室质量和能力认可准则",-1),a("span",{class:"cnas-clause"},"第4.3条款：文档控制",-1)])]),default:s(()=>[...e[3]||(e[3]=[a("span",{class:"cnas-desc"},"实验室应建立和维护文件控制程序，确保所有文件现行有效并易于获取",-1)])]),_:1})]),a("div",U,[t(c,{type:"primary",onClick:x},{default:s(()=>[t(l,null,{default:s(()=>[t(d(R))]),_:1}),e[4]||(e[4]=n(" 编辑 ",-1))]),_:1}),t(c,{onClick:z},{default:s(()=>[t(l,null,{default:s(()=>[t(d(S))]),_:1}),e[5]||(e[5]=n(" 打印 ",-1))]),_:1}),t(c,{onClick:I},{default:s(()=>[t(l,null,{default:s(()=>[t(d(V))]),_:1}),e[6]||(e[6]=n(" 导出PDF ",-1))]),_:1})]),a("div",X,[a("div",Y,[a("h1",Z,r(o.title||"加载中..."),1),a("div",tt,[a("span",et,[t(l,null,{default:s(()=>[t(d(q))]),_:1}),n(" "+r(o.category||"-"),1)]),a("span",st,[t(l,null,{default:s(()=>[t(d(H))]),_:1}),n(" "+r(o.author||"-"),1)]),a("span",at,[t(l,null,{default:s(()=>[t(d(O))]),_:1}),n(" "+r(o.date||"-"),1)]),t(N,{type:o.status==="published"?"success":"warning",size:"small",class:"status-tag"},{default:s(()=>[n(r(o.status==="published"?"已发布":"草稿"),1)]),_:1},8,["type"])])])]),a("div",ot,[_.value?(p(),u("div",nt,[t(B,{rows:10,animated:""}),e[7]||(e[7]=a("p",{class:"loading-text"},"正在加载文档内容...",-1))])):h.value?(p(),u("div",lt,[t(k,{description:"未指定文档ID","image-size":120},{image:s(()=>[t(l,{size:48,class:"error-icon"},{default:s(()=>[t(M)]),_:1})]),default:s(()=>[t(c,{type:"primary",onClick:y},{default:s(()=>[...e[8]||(e[8]=[n("返回文档体系",-1)])]),_:1})]),_:1})])):o.title?(p(),u("div",{key:3,class:"document-body",innerHTML:o.content},null,8,dt)):(p(),u("div",it,[t(k,{description:`找不到ID为 ${f.value} 的文档`,"image-size":120},{image:s(()=>[t(l,{size:48,class:"error-icon"},{default:s(()=>[t(P)]),_:1})]),default:s(()=>[t(c,{type:"primary",onClick:y},{default:s(()=>[...e[9]||(e[9]=[n("返回文档体系",-1)])]),_:1})]),_:1},8,["description"])]))])])}}}),pt=$(ct,[["__scopeId","data-v-35a4422f"]]);export{pt as default};
