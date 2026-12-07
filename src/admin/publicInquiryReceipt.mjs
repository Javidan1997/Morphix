/** Draft helper for anonymous public forms. Only the studio's shared inquiry store may confirm delivery. */
export class InquiryNotConfirmed extends Error {
 constructor(cause){ super('We could not confirm delivery. You can email hello@configuro.studio.',{cause}); this.name='InquiryNotConfirmed'; }
}

export async function awaitPublicReceipt(inquiry,{writeShared,writeSecondary,onDegraded=()=>{}}){
 let result;
 try { result=await writeShared(inquiry); }
 catch (error) { throw new InquiryNotConfirmed(error); }
 if(result?.ok!==true || result.skipped===true)throw new InquiryNotConfirmed();
 // The existing admin reader uses Supabase, not the visitor's browser or the ERP replica.
 // A secondary backlog does not undo a confirmed primary acknowledgement.
 if(writeSecondary) void Promise.resolve().then(()=>writeSecondary(result.inquiry??inquiry)).catch(()=>onDegraded());
 return result.inquiry??inquiry;
}
