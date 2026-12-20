/* ---------- model & runtime ---------- */
let M={els:[],wires:[]},nextId=1,byId={};
let rt={meter:false,step:false,paused:false,story:[],stepItems:[],mode:'edit',d:{},killed:false,shorts:0,chatter:false,log:[],probes:[null,null],pn:0,t0:0,N:null};
const contWire=false;
let sel=null,pending=null,newColor='k',wireView='skin',multi=new Set(),multiW=new Set(),boxMode=false,newSize='1.25',showNo=true;
const SZL=['0.5','0.75','1.25','2.0','3.5','5.5','8','14','22'];
const SZW={'0.5':1.4,'0.75':1.7,'1.25':2,'2.0':2.8,'3.5':3.6,'5.5':4.3,'8':5,'14':5.8,'22':6.6};
/* 各線徑的安培容量（PVC 60°C、周溫 35°C 以下、同一管內 3 條以下）
   3.5mm² 以上照屋內線路裝置規則 表一六～三；2.0mm² 以下照 PVC 花線的值，0.5mm² 是推估 */
