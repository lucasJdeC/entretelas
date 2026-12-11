package br.com.entretelas.ingles;

import android.app.AlertDialog;
import android.content.Intent;
import android.net.Uri;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.zip.*;

/** User-selected documents. Imported audio becomes visible only after a single directory rename. */
final class StudyFiles {
    static final int EXPORT=810, IMPORT=811, AUDIO_EXPORT=812, AUDIO_IMPORT=813;
    private static final long JSON_LIMIT=6L*1024*1024, ARCHIVE_LIMIT=256L*1024*1024;
    private static final String META="entretelas-audio.properties";
    private static final ExecutorService io=Executors.newSingleThreadExecutor();
    private final Main owner;
    private String pending;
    StudyFiles(Main owner){this.owner=owner;}

    void choose(String action,String json){
        int code;
        switch(action){
            case "export":code=EXPORT;break;
            case "import":code=IMPORT;break;
            case "audioExport":code=AUDIO_EXPORT;break;
            case "audioOpen":code=AUDIO_IMPORT;break;
            default:return;
        }
        boolean writing=code==EXPORT||code==AUDIO_EXPORT;
        if(code==EXPORT && (json==null||json.getBytes(StandardCharsets.UTF_8).length>JSON_LIMIT)){message("A seleção excede 6 MB. Exporte menos categorias por vez.");return;}
        if(code==AUDIO_EXPORT && Reading.takes(owner).length==0){message("Você ainda não tem gravações salvas.");return;}
        pending=code==EXPORT?json:null;
        Intent pick=new Intent(writing?Intent.ACTION_CREATE_DOCUMENT:Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE);
        pick.setType(code==AUDIO_EXPORT||code==AUDIO_IMPORT?"application/zip":"application/json");
        if(writing)pick.putExtra(Intent.EXTRA_TITLE,"EntreTelas-"+java.time.LocalDate.now()+(code==EXPORT?".json":"-fala.zip"));
        try{owner.startActivityForResult(pick,code);}catch(android.content.ActivityNotFoundException e){message("Não foi possível abrir o seletor de arquivos.");}
    }
    private void message(String text){owner.runOnUiThread(()->{if(!owner.isDestroyed()&&!owner.isFinishing())android.widget.Toast.makeText(owner,text,android.widget.Toast.LENGTH_LONG).show();});}
    static long copy(InputStream in,OutputStream out,long limit)throws IOException{
        if(in==null||out==null)throw new IOException();
        byte[] buf=new byte[16384];long size=0;int n;
        while((n=in.read(buf))!=-1){size+=n;if(size>limit)throw new IOException("Arquivo muito grande.");out.write(buf,0,n);}
        return size;
    }
    void result(int code,Uri uri){
        String body=pending;pending=null;
        if(uri==null)return;
        io.execute(()->{
            try{
                if(code==EXPORT){
                    if(body==null){message("A exportação foi interrompida. Selecione novamente as categorias.");return;}
                    try(OutputStream out=owner.getContentResolver().openOutputStream(uri,"wt")){out.write(body.getBytes(StandardCharsets.UTF_8));}
                    message("Cópia do estudo exportada.");
                }else if(code==IMPORT){
                    ByteArrayOutputStream data=new ByteArrayOutputStream();
                    try(InputStream in=owner.getContentResolver().openInputStream(uri)){copy(in,data,JSON_LIMIT);}
                    String raw=data.toString("UTF-8");
                    owner.runOnUiThread(()->owner.previewStudyCopy(raw));
                }else if(code==AUDIO_EXPORT){exportAudio(uri);message("Gravações exportadas.");}
                else if(code==AUDIO_IMPORT)inspectAudio(uri);
            }catch(Exception e){message("Não foi possível concluir. Confira o arquivo, o espaço disponível e tente novamente.");}
        });
    }
    private void exportAudio(Uri uri)throws IOException{
        File[] takes=Reading.takes(owner);
        if(takes.length==0)throw new IOException();
        long size=0;
        try(ZipOutputStream zip=new ZipOutputStream(new BufferedOutputStream(owner.getContentResolver().openOutputStream(uri,"wt")))){
            Properties p=new Properties();p.setProperty("version","1");p.setProperty("date",Long.toString(System.currentTimeMillis()));p.setProperty("count",Integer.toString(takes.length));
            zip.putNextEntry(new ZipEntry(META));p.store(zip,null);zip.closeEntry();
            for(File take:takes)for(String leaf:new String[]{"passage.txt","voice.m4a"}){
                zip.putNextEntry(new ZipEntry(take.getName()+"/"+leaf));
                try(InputStream in=new FileInputStream(new File(take,leaf))){size+=copy(in,zip,Math.min(ARCHIVE_LIMIT-size,leaf.endsWith("txt")?65536:4*1024*1024));}
                zip.closeEntry();
            }
        }
    }
    private static Set<String> existing(Main owner){
        Set<String> names=new HashSet<>();for(File f:Reading.takes(owner))names.add(f.getName());return names;
    }
    private static void discard(File file){
        if(file==null)return;
        File[] children=file.listFiles();if(children!=null)for(File child:children)discard(child);
        file.delete();
    }
    private void inspectAudio(Uri uri)throws Exception{
        File packed=File.createTempFile("study-audio-",".zip",owner.getCacheDir());
        File stage=null;
        try{
            try(InputStream in=owner.getContentResolver().openInputStream(uri);OutputStream out=new FileOutputStream(packed)){copy(in,out,ARCHIVE_LIMIT+1024*1024);}
            stage=Files.createTempDirectory(owner.getCacheDir().toPath(),"study-takes-").toFile();
            long date;int count;long size=0;
            try(ZipFile zip=new ZipFile(packed)){
                ZipEntry meta=zip.getEntry(META);if(meta==null||meta.getSize()<0||meta.getSize()>4096)throw new IOException();
                Properties p=new Properties();try(InputStream in=zip.getInputStream(meta)){p.load(in);}
                if(!"1".equals(p.getProperty("version")))throw new IOException();
                date=Long.parseLong(p.getProperty("date"));count=Integer.parseInt(p.getProperty("count"));
                if(date<=0||count<=0||count>5000||zip.size()!=2*count+1)throw new IOException();
                Enumeration<? extends ZipEntry> entries=zip.entries();
                while(entries.hasMoreElements()){
                    ZipEntry e=entries.nextElement();String name=e.getName();if(META.equals(name))continue;
                    if(!name.matches("take-[0-9]{13}-[0-9a-fA-F]{8}(?:-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}/(?:voice\\.m4a|passage\\.txt)"))throw new IOException();
                    File dest=new File(stage,name);Files.createDirectories(dest.getParentFile().toPath());
                    if(!dest.createNewFile())throw new IOException();
                    CRC32 crc=new CRC32();
                    try(InputStream in=new CheckedInputStream(zip.getInputStream(e),crc);OutputStream out=new FileOutputStream(dest)){
                        long bytes=copy(in,out,Math.min(ARCHIVE_LIMIT-size,name.endsWith("txt")?65536:4*1024*1024));
                        if(bytes<=0||bytes!=e.getSize()||crc.getValue()!=e.getCrc())throw new IOException();size+=bytes;
                    }
                }
            }
            File[] takes=stage.listFiles();if(takes==null||takes.length!=count)throw new IOException();
            Set<String> local=existing(owner);int overlap=0;
            for(File take:takes){
                if(!new File(take,"passage.txt").isFile())throw new IOException();
                try(DataInputStream in=new DataInputStream(new FileInputStream(new File(take,"voice.m4a")))){
                    in.readInt();if(in.readInt()!=0x66747970)throw new IOException();
                }
                if(local.contains(take.getName()))overlap++;
            }
            File ready=stage;final int duplicate=overlap;
            owner.runOnUiThread(()->previewAudio(ready,date,count,duplicate));stage=null;
        }finally{packed.delete();discard(stage);}
    }
    private void previewAudio(File stage,long date,int count,int duplicate){
        if(owner.isFinishing()||owner.isDestroyed()){io.execute(()->discard(stage));return;}
        AlertDialog dialog=new AlertDialog.Builder(owner).setTitle("Restaurar gravações?")
            .setMessage(java.text.DateFormat.getDateTimeInstance().format(new Date(date))+"\n\n"+(count-duplicate)+" novas · "+duplicate+" já presentes")
            .setNegativeButton("Cancelar",(d,w)->io.execute(()->discard(stage)))
            .setPositiveButton("Restaurar",(d,w)->io.execute(()->commitAudio(stage))).create();
        dialog.setOnCancelListener(d->io.execute(()->discard(stage)));dialog.show();
    }
    private void commitAudio(File stage){
        try{
            Set<String> local=existing(owner);File[] takes=stage.listFiles();if(takes==null)throw new IOException();
            for(File f:takes)if(local.contains(f.getName()))discard(f);
            if(stage.list().length>0){
                File root=Reading.library(owner);Files.createDirectories(root.toPath());
                Files.move(stage.toPath(),new File(root,"import-"+UUID.randomUUID()).toPath(),StandardCopyOption.ATOMIC_MOVE);
            }
            ReadingReminder.schedule(owner);message("Gravações restauradas.");
        }catch(Exception e){message("Não foi possível restaurar as gravações.");}
        finally{discard(stage);}
    }
}
