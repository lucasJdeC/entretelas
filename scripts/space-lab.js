// Included only in the tester APK by build-apk.ps1 -DeveloperTools.
globalThis.spaceLab={
    get active(){return get('spaceSimulationActive',false);},
    set active(value){put('spaceSimulationActive',!!value);},
    hour:null,
    wallet(){return get('spaceTestWallet',null)||walletOf({});},
    save(wallet){put('spaceTestWallet',wallet);syncPetWidget(rewardState());},
    panel(){
        const balance=this.wallet().balance;
        return '<section class="card"><h2>Testar a loja</h2><p>Experimente compras e decorações em uma coleção de teste. Seus pontos de estudo continuam separados.</p>'+
            '<label for="labAmount">Créditos para adicionar</label><input type="number" id="labAmount" min="1" max="100000" step="1" value="1000">'+
            btn('Adicionar e abrir loja','space:lab:add')+'<p class="sub">Saldo de teste: '+balance+' pts</p>'+
            btn('Abrir cenário de teste','space:lab:enter','secondary')+
            '<h3>Simular evolução</h3><label for="labBond">Dias de vínculo</label><input type="number" id="labBond" min="0" max="1000" value="'+(this.wallet().care?.bond||0)+'">'+
            '<label for="labHour">Horário</label><select id="labHour">'+[['','Automático'],[6,'Amanhecer'],[12,'Dia'],[18,'Pôr do sol'],[22,'Noite']].map(([h,t])=>'<option value="'+h+'" '+(this.hour===h?'selected':'')+'>'+t+'</option>').join('')+'</select>'+
            btn('Aplicar na simulação','space:lab:simulate')+btn('Desbloquear catálogo de teste','space:lab:all','secondary')+btn('Simular vencimentos','space:lab:expire','secondary')+'</section>';
    },
    action(id){
        if(['all','expire','simulate'].includes(id)){
            const w=expandWallet(this.wallet());
            if(id==='all'){
                w.items=Object.keys(goods);w.care??=emptyCare();w.goal='';
            }
            if(id!=='simulate'){
                const until=id==='expire'?1:expiresAfterTen(0);
                for(const scene of Object.keys(fees))if(w.items.includes(scene))w.expiry[scene]=until;
                if(w.items.includes('cafe'))w.until=until;
            }else{
                const bond=Number(document.querySelector('#labBond').value);
                if(!Number.isInteger(bond)||bond<0||bond>1000){spaceNote='Escolha de 0 a 1.000 dias.';return;}
                if(!w.items.includes('dog'))w.items.push('dog');
                w.care??=emptyCare();w.care.bond=bond;
                if((w.gear.wear==='medal'&&bond<30)||(w.gear.wear==='crown'&&bond<100))delete w.gear.wear;
                const hour=document.querySelector('#labHour').value;
                this.hour=hour===''?null:Number(hour);
            }
            this.save(w);this.active=true;spaceTab='room';return;
        }
        if(id==='companion'){
            this.active=!this.active;spaceTab='companion';petPanel='';return;
        }
        if(id==='exit'){this.active=false;spaceTab='room';spaceNote='Carteira de estudo ativa.';return;}
        if(id==='enter'){this.active=true;spaceTab='room';return;}
        if(id==='practiceDay'&&this.active){
            const w=this.wallet();
            if(!w.care||!w.items.includes('dog'))return;
            w.care.fed='';w.care.earned='';earnPortion(w,day());this.save(w);
            spaceTab='companion';petPanel='care';spaceNote='Dia de teste preparado.';
            return;
        }
        if(id!=='add')return;
        const n=Number(document.querySelector('#labAmount')?.value),w=this.wallet();
        if(!Number.isSafeInteger(n)||n<1||n>100000||!Number.isSafeInteger(w.balance+n)){
            spaceNote='Use um valor inteiro entre 1 e 100.000.';return;
        }
        logPoints(w,n,'Créditos de teste');this.save(w);this.active=true;spaceTab='shop';
        spaceNote=n+' créditos adicionados à simulação.';
    }
};
