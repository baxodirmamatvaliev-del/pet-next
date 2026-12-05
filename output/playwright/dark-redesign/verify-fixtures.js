async (page) => {
 const product={_id:'fixture-product',memberId:'fixture-member',productCategory:'DOG',productType:'TOY',productStatus:'ACTIVE',productName:'[TEST FIXTURE] Cotton rope toy',productDesc:'Synthetic browser fixture — no actual product or purchase.',productImages:['img/products/cotton-rope-toy.png'],productVariants:[{sku:'fixture-sku',color:'Cream',size:'M',price:12000,stock:10}],productRating:0,productReviews:0,productSold:0,productRank:0,productLikes:0,productViews:0,meLiked:[],createdAt:'2026-12-01T00:00:00Z',updatedAt:'2026-12-01T00:00:00Z'};
 const member={_id:'fixture-member',memberNick:'TEST FIXTURE',memberFullName:'TEST FIXTURE',memberPhone:'01000000000',memberAddress:'Synthetic address',memberType:'USER',memberStatus:'ACTIVE',memberAuthType:'PHONE',memberImage:'',memberDesc:'Synthetic browser fixture',memberPets:0,memberArticles:0,memberFollowers:0,memberFollowings:0,memberPoints:0,memberLikes:0,memberViews:0,memberComments:0,memberRank:0,memberWarnings:0,memberBlocks:0,meFollowed:[],createdAt:'2026-12-01T00:00:00Z',updatedAt:'2026-12-01T00:00:00Z'};
 const pet={_id:'fixture-pet',petType:'DOG',petListingType:'ADOPTION',petStatus:'ACTIVE',petLocation:'SEOUL',petTitle:'[TEST FIXTURE] A new friend',petName:'TEST FIXTURE',petBreed:'Test',petGender:'UNKNOWN',petAgeMonths:12,petPrice:0,petImages:['img/pet-care/daily-walk.jpg'],petDesc:'Synthetic browser fixture',petViews:0,petLikes:0,petComments:0,petRank:0,memberId:member._id,memberData:member,meLiked:[],createdAt:'2026-12-01T00:00:00Z',updatedAt:'2026-12-01T00:00:00Z'};
 const token='eyJhbGciOiJub25lIn0.'+btoa(JSON.stringify({sub:member._id,memberNick:member.memberNick,memberType:'USER',exp:Math.floor(Date.now()/1000)+3600}))+'.fixture';
 await page.route('**/graphql',async route=>{
  const query=route.request().postDataJSON()?.query||'';
  const data={};
  if(query.includes('refreshToken')) data.refreshToken={accessToken:token};
  if(query.includes('getProducts(')) data.getProducts={list:[product],metaCounter:[{total:1}]};
  if(query.includes('getProduct(')) data.getProduct=product;
  if(query.includes('getMember(')) data.getMember=member;
  if(query.includes('getPet(')) data.getPet=pet;
  if(query.includes('getPets(')) data.getPets={list:[pet],metaCounter:[{total:1}]};
  if(query.includes('getComments(')) data.getComments={list:[],metaCounter:[{total:0}]};
  if(query.includes('getMyNotifications(')) data.getMyNotifications={list:[],metaCounter:[{total:0}]};
  if(query.includes('getMyOrders(')) data.getMyOrders={list:[],metaCounter:[{total:0}]};
  if(query.includes('getMyCart')) data.getMyCart={memberId:member._id,cartItems:[{productId:product._id,sku:'fixture-sku',quantity:1,productData:product,unitPrice:12000,subtotal:12000,available:true}],totalQuantity:1,totalAmount:12000};
  if(query.includes('mutation')&&!query.includes('refreshToken')) return route.fulfill({json:{errors:[{message:'Fixture mode: writes are disabled'}]}});
  return route.fulfill({json:{data}});
 });
 await page.route('http://localhost:3002/img/**', route=>route.fulfill({status:302,headers:{location:route.request().url().replace('localhost:3002','localhost:3000')}}));
 const out=[];
 for(const scheme of ['dark']){
  await page.emulateMedia({colorScheme:scheme,reducedMotion:'reduce'});
  await page.evaluate(scheme=>localStorage.setItem('pet-theme',scheme),scheme);
  for(const width of [390,768,1024,1440]){
   await page.setViewportSize({width,height:1000});
   for(const [name,route] of [['catalog','/product'],['product-detail','/product/detail?id=fixture-product'],['pet-detail','/pet/detail?id=fixture-pet'],['cart','/cart'],['checkout','/checkout'],['profile','/mypage?category=myProfile']]){
    await page.goto('http://localhost:3000/ko'+route,{waitUntil:'domcontentloaded'});
    if(name === 'product-detail') await page.locator('.product-detail h1').waitFor({state:'visible'});
    await page.locator('main').waitFor({state:'visible'}); await page.waitForTimeout(1400); await page.evaluate(()=>document.fonts.ready);
    await page.screenshot({path:'output/playwright/dark-redesign/'+name+'-fixture-'+scheme+'-'+width+'.png'});
    out.push(await page.evaluate(({name,scheme})=>({name,scheme,width:innerWidth,actualTheme:document.documentElement.getAttribute('data-mui-color-scheme'),overflow:document.documentElement.scrollWidth-innerWidth,main:document.querySelector('main')?.innerText.slice(0,170)}),{name,scheme}));
   }
  }
 }
 return out;
}
