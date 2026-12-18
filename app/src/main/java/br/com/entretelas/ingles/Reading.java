package br.com.entretelas.ingles;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.res.ColorStateList;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.media.MediaPlayer;
import android.media.MediaRecorder;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.SystemClock;
import android.view.View;
import android.view.WindowInsets;
import android.widget.*;
import java.io.File;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.text.DateFormat;
import java.time.Instant;
import java.time.LocalTime;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Arrays;
import java.util.Comparator;
import java.util.Date;
import java.util.UUID;
import java.util.List;

/** Foreground-only reading practice. Each saved directory is one complete take. */
public final class Reading extends Activity {
    private static final String PASSAGE="On Saturday morning, I walk to a small bakery near my home. I buy some bread and sit by the window. Outside, people are walking to the market. I take a deep breath and enjoy the quiet start to my day.";
    private final Handler clock=new Handler(android.os.Looper.getMainLooper());
    private LinearLayout content;
    private ScrollView scroll;
    private TextView status;
    private MediaRecorder recorder;
    private MediaPlayer player;
    private File draft,playing;
    private String passage,message="";
    private long started;
    private int paper,ink,muted,accent,card;
    private boolean showOlder;
    private ReadingHistory history;
    private static boolean stagingChecked;

    static Intent intent(Context c,boolean dark,String color){
        return new Intent(c,Reading.class).putExtra("dark",dark).putExtra("accent",color);
    }
    static SharedPreferences prefs(Context c){return c.getSharedPreferences("reading-practice",MODE_PRIVATE);}
    static File library(Context c){return new File(c.getNoBackupFilesDir(),"readings");}
    private static synchronized void clearAbandonedDrafts(Context c){
        if(stagingChecked)return;
        stagingChecked=true;
        File[] dirs=library(c).listFiles(f->f.isDirectory() && f.getName().startsWith("draft-"));
        if(dirs!=null)for(File dir:dirs)removeFiles(dir);
    }
    static File[] takes(Context c){
        File root=library(c);
        java.util.ArrayList<File> folders=new java.util.ArrayList<>();
        folders.add(root);
        File[] batches=root.listFiles(f->f.isDirectory() && f.getName().startsWith("import-"));
        if(batches!=null)folders.addAll(Arrays.asList(batches));
        java.util.ArrayList<File> takes=new java.util.ArrayList<>();
        for(File folder:folders){
            File[] saved=folder.listFiles(f->f.isDirectory() && f.getName().startsWith("take-"));
            if(saved!=null)takes.addAll(Arrays.asList(saved));
        }
        takes.sort(Comparator.comparing(File::getName).reversed());
        return takes.toArray(new File[0]);
    }
    private static long timestamp(File take){return Long.parseLong(take.getName().split("-")[1]);}
    static boolean due(Context c){
        if(!prefs(c).getBoolean("reminders",false))return false;
        LocalDate today=LocalDate.now();
        if(today.toEpochDay()<prefs(c).getLong("later",0))return false;
        File[] files=takes(c);
        return files.length>0 && !today.isBefore(Instant.ofEpochMilli(timestamp(files[0])).atZone(ZoneId.systemDefault()).toLocalDate().plusDays(ReminderCenter.period(c,1)));
    }
    static long reminderAt(Context c){
        File[] saved=takes(c);
        if(saved.length==0 || !prefs(c).getBoolean("reminders",false))return 0;
        ZoneId zone=ZoneId.systemDefault();
        long day=Instant.ofEpochMilli(timestamp(saved[0])).atZone(zone).toLocalDate().plusDays(ReminderCenter.period(c,1)).toEpochDay();
        return LocalDate.ofEpochDay(Math.max(day,prefs(c).getLong("later",0))).atTime(LocalTime.ofSecondOfDay(ReminderCenter.minute(c,1)*60)).atZone(zone).toInstant().toEpochMilli();
    }
    static void later(Context c){prefs(c).edit().putLong("later",LocalDate.now().plusDays(1).toEpochDay()).apply();ReadingReminder.schedule(c);}
    private static File clip(File dir){return new File(dir,"voice.m4a");}
    private static File script(File dir){return new File(dir,"passage.txt");}
    private int dp(int n){return Math.round(n*getResources().getDisplayMetrics().density);}
    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        boolean dark=getIntent().getBooleanExtra("dark",Main.systemDarkMode(this));
        setTheme(dark?android.R.style.Theme_Material_NoActionBar:android.R.style.Theme_Material_Light_NoActionBar);
        String color=getIntent().getStringExtra("accent");
        accent=color!=null && color.matches("#[a-fA-F0-9]{6}")?Color.parseColor(color):0xff174b42;
        paper=dark?0xff192022:0xfff6f5ee;ink=dark?0xfff4f2e9:0xff202e29;
        card=dark?0xff273133:0xfffffef9;muted=dark?0xffb9c6c0:0xff53675e;
        getWindow().setStatusBarColor(paper);getWindow().setNavigationBarColor(paper);
        if(!dark)getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR|View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        scroll=new ScrollView(this);scroll.setFillViewport(true);scroll.setBackgroundColor(paper);
        if(Build.VERSION.SDK_INT>=35)scroll.setOnApplyWindowInsetsListener((v,insets)->{
            android.graphics.Insets b=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout());
            v.setPadding(b.left,b.top,b.right,b.bottom);return WindowInsets.CONSUMED;
        });
        content=new LinearLayout(this);content.setPadding(dp(20),dp(12),dp(20),dp(28));content.setOrientation(LinearLayout.VERTICAL);
        scroll.addView(content);setContentView(scroll);
        clearAbandonedDrafts(this);
        refreshHistory();
        if(state!=null && history.passages.containsKey(state.getString("passage")))passage=state.getString("passage");
        showOlder=state!=null && state.getBoolean("showOlder");
        render();
    }
    private void refreshHistory(){
        history=new ReadingHistory(takes(this));
        if(draft==null && !history.passages.containsKey(passage))passage=history.passages.isEmpty()?PASSAGE:history.passages.keySet().iterator().next();
    }
    @Override protected void onSaveInstanceState(Bundle state){
        super.onSaveInstanceState(state);state.putString("passage",passage);state.putBoolean("showOlder",showOlder);
    }
    private TextView line(String text,int size,int color){return line(content,text,size,color);}
    private TextView line(LinearLayout parent,String text,int size,int color){
        TextView v=new TextView(this);v.setText(text);v.setTextSize(size);v.setTextColor(color);
        v.setPadding(0,dp(6),0,dp(6));parent.addView(v);return v;
    }
    private void button(String label,Runnable action,boolean primary){button(content,label,action,primary);}
    private Button button(LinearLayout parent,String label,Runnable action,boolean primary){
        Button b=new Button(this);b.setAllCaps(false);b.setText(label);
        b.setTextColor(primary?Color.WHITE:ink);b.setBackgroundTintList(ColorStateList.valueOf(primary?accent:card));
        b.setOnClickListener(v->action.run());parent.addView(b,-1,-2);return b;
    }
    private void render(){
        content.removeAllViews();
        button("‹  Voltar",this::onBackPressed,false);
        line("Leitura em voz alta",29,ink).setTypeface(Typeface.SERIF);
        line("Leia o trecho no seu ritmo. Você pode ouvir a gravação antes de salvá-la.",16,muted);
        if(history.passages.size()>1 && draft==null)button("Escolher trecho",()->{
            String[] texts=history.passages.keySet().toArray(new String[0]);
            new AlertDialog.Builder(this).setTitle("Escolha o trecho").setItems(texts,(d,index)->{
                stopPlayer();passage=texts[index];showOlder=false;message="";render();
            }).show();
        },false);
        TextView excerpt=line(passage,22,Color.WHITE);excerpt.setTypeface(Typeface.SERIF);
        excerpt.setTextLocale(java.util.Locale.ENGLISH);
        GradientDrawable bg=new GradientDrawable();bg.setColor(accent);bg.setCornerRadius(dp(16));excerpt.setBackground(bg);
        excerpt.setPadding(dp(18),dp(16),dp(18),dp(16));
        status=line(message,16,ink);status.setAccessibilityLiveRegion(View.ACCESSIBILITY_LIVE_REGION_POLITE);
        if(recorder!=null){
            status.setAccessibilityLiveRegion(View.ACCESSIBILITY_LIVE_REGION_NONE);
            status.setText("Gravando…");button("Parar gravação",this::stopRecording,true);
            clock.removeCallbacks(ticker);clock.post(ticker);return;
        }
        if(draft==null)button(history.readings(passage).isEmpty()?"Gravar minha leitura":"Gravar de novo",this::record,true);
        else{
            playbackButton(draft,"Ouvir minha tentativa");
            button("Salvar gravação",this::save,true);
            button("Descartar tentativa",()->{stopPlayer();discardDraft();message="Tentativa descartada.";render();},false);
        }
        CheckBox reminder=new CheckBox(this);
        reminder.setText("Notificar para reler após "+ReminderCenter.period(this,1)+" dias");reminder.setTextColor(ink);
        reminder.setChecked(prefs(this).getBoolean("reminders",false));
        reminder.setOnCheckedChangeListener((v,on)->{
            prefs(this).edit().putBoolean("reminders",on).apply();
            if(on && Build.VERSION.SDK_INT>=33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)!=PackageManager.PERMISSION_GRANTED)requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS},13);
            else ReadingReminder.schedule(this);
        });
        content.addView(reminder);
        List<File> saved=history.readings(passage);
        line("Sua evolução",22,ink).setTypeface(Typeface.SERIF);
        if(saved.isEmpty())line("Salve uma leitura para começar a acompanhar este trecho.",15,muted);
        else{
            LinearLayout pair=new LinearLayout(this);
            boolean sideBySide=getResources().getConfiguration().screenWidthDp>=320 && getResources().getConfiguration().fontScale<=1.3f;
            pair.setOrientation(sideBySide?LinearLayout.HORIZONTAL:LinearLayout.VERTICAL);content.addView(pair,-1,-2);
            comparisonCard(pair,saved.get(saved.size()-1),"Primeira leitura",sideBySide);
            if(saved.size()>1)comparisonCard(pair,saved.get(0),"Mais recente",sideBySide);
            else line("Grave o mesmo trecho outra vez para comparar as duas leituras.",15,muted);
        }
        if(!saved.isEmpty() || !history.unknown.isEmpty()){
            button(showOlder?"Fechar histórico":"Histórico de gravações",()->{showOlder=!showOlder;render();},false);
            if(showOlder){
                for(File file:saved)historyEntry(file);
                if(!history.unknown.isEmpty())line("Gravações com texto indisponível",18,ink);
                for(File file:history.unknown)historyEntry(file);
            }
        }
    }
    private String dateOf(File file){
        return DateFormat.getDateTimeInstance(DateFormat.SHORT,DateFormat.SHORT).format(new Date(timestamp(file)));
    }
    private void historyEntry(File file){
        String date=dateOf(file);
        playbackButton(file,"Ouvir leitura de "+date);
        button("Excluir gravação de "+date,()->confirmDelete(file),false);
    }
    private void comparisonCard(LinearLayout pair,File file,String name,boolean horizontal){
        LinearLayout panel=new LinearLayout(this);panel.setOrientation(LinearLayout.VERTICAL);
        GradientDrawable background=new GradientDrawable();background.setColor(card);background.setCornerRadius(dp(14));panel.setBackground(background);
        panel.setPadding(dp(12),dp(8),dp(12),dp(8));
        LinearLayout.LayoutParams params=horizontal?new LinearLayout.LayoutParams(0,-2,1):new LinearLayout.LayoutParams(-1,-2);
        if(pair.getChildCount()>0){if(horizontal)params.setMarginStart(dp(8));else params.topMargin=dp(8);}
        pair.addView(panel,params);
        line(panel,name,17,ink).setTypeface(Typeface.DEFAULT_BOLD);
        String date=dateOf(file);line(panel,date,14,muted);
        playbackButton(panel,file,"Ouvir","Ouvir "+name+" de "+date);
    }
    private final Runnable ticker=new Runnable(){
        @Override public void run(){
            if(recorder==null)return;
            long seconds=(SystemClock.elapsedRealtime()-started)/1000;
            status.setText("Gravando · "+seconds+" s de 90 s");clock.postDelayed(this,1000);
        }
    };
    private void record(){
        stopPlayer();
        if(checkSelfPermission(Manifest.permission.RECORD_AUDIO)!=PackageManager.PERMISSION_GRANTED){
            requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO},12);return;
        }
        try{
            File folder=library(this);if(!folder.isDirectory() && !folder.mkdirs())throw new IOException();
            // Staging and committed directories share a volume. Only take-* is visible in history.
            draft=Files.createTempDirectory(folder.toPath(),"draft-").toFile();
            Files.write(script(draft).toPath(),passage.getBytes(StandardCharsets.UTF_8));
            recorder=new MediaRecorder();
            recorder.setAudioSource(MediaRecorder.AudioSource.MIC);recorder.setOutputFormat(MediaRecorder.OutputFormat.MPEG_4);
            recorder.setAudioEncoder(MediaRecorder.AudioEncoder.AAC);recorder.setAudioEncodingBitRate(64000);
            recorder.setOutputFile(clip(draft).getPath());recorder.setMaxDuration(90000);
            recorder.setOnInfoListener((r,what,extra)->{if(r==recorder && what==MediaRecorder.MEDIA_RECORDER_INFO_MAX_DURATION_REACHED)stopRecording();});
            recorder.setOnErrorListener((r,what,extra)->{if(r==recorder){releaseRecorder();discardDraft();message="A gravação foi interrompida. Tente novamente.";render();}});
            recorder.prepare();recorder.start();started=SystemClock.elapsedRealtime();render();
        }catch(IOException|RuntimeException ex){
            releaseRecorder();discardDraft();message="Não foi possível gravar. Confira o acesso ao microfone e tente novamente.";render();
        }
    }
    @Override public void onRequestPermissionsResult(int code,String[] permissions,int[] results){
        super.onRequestPermissionsResult(code,permissions,results);
        if(code==13){ReadingReminder.schedule(this);message=results.length>0 && results[0]==PackageManager.PERMISSION_GRANTED?"Notificações permitidas.":"Convite disponível dentro do app. Para receber notificações, permita nos ajustes do Android.";render();return;}
        if(code!=12)return;
        if(results.length>0 && results[0]==PackageManager.PERMISSION_GRANTED)message="Microfone permitido. Toque em Gravar quando quiser começar.";
        else message="Para gravar, permita o microfone nos ajustes do EntreTelas. Você ainda pode ouvir as leituras salvas.";
        render();
    }
    private void releaseRecorder(){
        clock.removeCallbacks(ticker);
        if(recorder!=null){MediaRecorder r=recorder;recorder=null;r.release();}
    }
    private void stopRecording(){
        if(recorder==null)return;
        boolean ok=true;
        try{recorder.stop();}catch(RuntimeException ex){ok=false;}finally{releaseRecorder();}
        if(ok && clip(draft).length()>0)message="Tentativa pronta. Ouça ou salve sua leitura.";
        else{discardDraft();message="O áudio ficou muito curto. Tente novamente.";}
        render();
    }
    private void save(){
        if(draft==null || recorder!=null)return;
        stopPlayer();
        File dest=new File(library(this),"take-"+System.currentTimeMillis()+"-"+UUID.randomUUID());
        if(draft.renameTo(dest)){draft=null;refreshHistory();message="Leitura salva neste celular.";prefs(this).edit().remove("later").remove("notified").apply();ReadingReminder.schedule(this);}
        else message="Não foi possível salvar. Sua tentativa continua disponível.";
        render();
    }
    private void playbackButton(File file,String label){playbackButton(content,file,label,label);}
    private void playbackButton(LinearLayout parent,File file,String label,String description){
        Button play=button(parent,file.equals(playing)?"Parar":label,()->{
            boolean stop=file.equals(playing);stopPlayer();
            if(!stop)try{
                player=new MediaPlayer();player.setDataSource(clip(file).getAbsolutePath());
                player.setOnCompletionListener(p->{if(player==p){stopPlayer();render();}});
                player.setOnErrorListener((p,w,e)->{if(player==p){stopPlayer();message="Não foi possível reproduzir este áudio.";render();}return true;});
                player.prepare();player.start();playing=file;
            }catch(IOException|RuntimeException ex){stopPlayer();message="Não foi possível reproduzir este áudio.";}
            render();
        },false);
        play.setContentDescription(file.equals(playing)?"Parar reprodução":description);
    }
    private void stopPlayer(){if(player!=null){player.release();player=null;}playing=null;}
    private static void removeFiles(File dir){
        clip(dir).delete();script(dir).delete();dir.delete();
    }
    private void discardDraft(){if(draft!=null){removeFiles(draft);draft=null;}}
    private void confirmDelete(File file){
        new AlertDialog.Builder(this).setTitle("Excluir esta gravação?").setNegativeButton("Manter",null)
            .setPositiveButton("Excluir",(d,w)->{
                stopPlayer();
                File trash=new File(library(this),"draft-"+UUID.randomUUID());
                if(file.renameTo(trash)){removeFiles(trash);refreshHistory();ReadingReminder.schedule(this);message="Gravação excluída.";}
                else message="Não foi possível excluir a gravação.";
                render();
            }).show();
    }
    @Override public void onBackPressed(){
        if(draft==null){super.onBackPressed();return;}
        if(recorder!=null)stopRecording();
        new AlertDialog.Builder(this).setMessage("Sair e descartar a tentativa que ainda não foi salva?")
            .setNegativeButton("Continuar aqui",null).setPositiveButton("Descartar e sair",(d,w)->finish()).show();
    }
    @Override protected void onStart(){super.onStart();Main.visible++;}
    @Override protected void onPause(){
        if(recorder!=null){releaseRecorder();discardDraft();message="Gravação interrompida ao sair da tela.";render();}
        if(player!=null){stopPlayer();render();}
        super.onPause();
    }
    @Override protected void onStop(){Main.visible--;super.onStop();}
    @Override protected void onDestroy(){releaseRecorder();stopPlayer();discardDraft();super.onDestroy();}
}
