// The seat list is never served as a file. Search goes through /api/seat only.
export async function onRequest(){
  return new Response('Not found',{status:404,headers:{'Cache-Control':'no-store'}});
}
