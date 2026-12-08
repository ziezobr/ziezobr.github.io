import{e as n,a as i,d as s}from"./index-DGcT_xmX.js";import{u}from"./useQuery-CDeiPc4n.js";/**
 * @license lucide-react v0.462.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const l=n("ChevronDown",[["path",{d:"m6 9 6 6 6-6",key:"qrunsl"}]]),m=()=>{const{user:e,loading:o}=i(),r=u({queryKey:["admin-role",e==null?void 0:e.id],enabled:!!e,staleTime:3e4,retry:1,queryFn:async()=>{const{data:t,error:a}=await s.rpc("has_role",{_user_id:e.id,_role:"admin"}).abortSignal(AbortSignal.timeout(8e3));if(a)throw a;return t===!0}});return{isAdmin:!!e&&r.data===!0,loading:o||!!e&&r.isPending,error:r.error,retry:r.refetch,user:e}};export{l as C,m as u};
