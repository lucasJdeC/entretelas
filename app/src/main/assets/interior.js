const roomColours={sand:['Areia','#e6d7be'],sage:['Sálvia','#b2c5af'],blue:['Névoa azul','#b8cbd5']};
const deskStyles={oak:'Carvalho',studio:'Mesa de estúdio'};
const baseInterior={style:'classic',wall:'sand',desk:'oak'};
function modernRoom(interior){
    return '<img class="space-bg" src="space_modern_'+interior.wall+'.jpg" alt="Quarto contemporâneo com parede '+roomColours[interior.wall][0]+'"><img class="modern-desk" src="space_desk_'+interior.desk+'.png" alt="'+deskStyles[interior.desk]+'">';
}