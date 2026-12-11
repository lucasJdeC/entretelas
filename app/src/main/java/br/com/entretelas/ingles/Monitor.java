package br.com.entretelas.ingles;

import android.app.*;
import android.content.*;
import android.media.AudioManager;
import android.media.AudioAttributes;
import android.media.AudioPlaybackConfiguration;
import android.os.*;
import android.provider.Settings;

public final class Monitor extends Service {
    static final String PAUSE="br.com.entretelas.ingles.PAUSE", CHANNEL="study", INVITE="challenge";
    static volatile boolean running;
    private boolean registered;
    static SharedPreferences prefs(Context c){return c.getSharedPreferences("mode",MODE_PRIVATE);}
    static void channels(Context c){
        NotificationManager n=c.getSystemService(NotificationManager.class);
        n.createNotificationChannel(new NotificationChannel(CHANNEL,"Monitor do desbloqueio",NotificationManager.IMPORTANCE_LOW));
        n.createNotificationChannel(new NotificationChannel(INVITE,"Convites para praticar",NotificationManager.IMPORTANCE_DEFAULT));
    }
    static boolean allowed(Context c,String id){
        NotificationManager n=c.getSystemService(NotificationManager.class);
        return n.areNotificationsEnabled() && n.getNotificationChannel(id).getImportance()!=NotificationManager.IMPORTANCE_NONE;
    }
    private final Handler handler=new Handler(Looper.getMainLooper());
    private QuestionWindow window;
    private boolean handled;
    private long checkUntil;
    void diagnostic(String message){prefs(this).edit().putString("diagnostic",message).apply();}
    private boolean unlocked(){
        KeyguardManager keyguard=getSystemService(KeyguardManager.class);
        return getSystemService(PowerManager.class).isInteractive() && !keyguard.isKeyguardLocked() && !keyguard.isDeviceLocked();
    }
    private final Runnable checkUnlock=new Runnable(){
        @Override public void run(){
            if(!running || handled)return;
            if(unlocked()){handled=true;offer();return;}
            if(SystemClock.elapsedRealtime()<checkUntil)handler.postDelayed(this,450);
        }
    };
    private void scheduleCheck(){
        handler.removeCallbacks(checkUnlock);
        checkUntil=SystemClock.elapsedRealtime()+20000;
        handler.postDelayed(checkUnlock,350);
    }
    void dismissQuestion(){if(window!=null){window.close();window=null;}handler.removeCallbacks(checkContext);}
    private boolean audioBusy(){
        AudioManager audio=getSystemService(AudioManager.class);
        if(audio.getMode()!=AudioManager.MODE_NORMAL || audio.isMusicActive())return true;
        for(AudioPlaybackConfiguration playback:audio.getActivePlaybackConfigurations()){
            int usage=playback.getAudioAttributes().getUsage();
            if(usage==AudioAttributes.USAGE_ALARM || usage==AudioAttributes.USAGE_NOTIFICATION_RINGTONE || usage==AudioAttributes.USAGE_VOICE_COMMUNICATION)return true;
        }
        return false;
    }
    private final Runnable checkContext=new Runnable(){
        @Override public void run(){
            if(window==null)return;
            if(!unlocked() || audioBusy() || !Settings.canDrawOverlays(Monitor.this)){dismissQuestion();return;}
            handler.postDelayed(this,1000);
        }
    };
    void windowReady(){
        prefs(this).edit().putInt("unconfirmed",0).apply();
        diagnostic("O Android aceitou a janela e a pergunta carregou.");
    }
    void windowFailed(String reason){
        dismissQuestion();
        SharedPreferences p=prefs(this);
        int failures=p.getInt("unconfirmed",0)+1;
        SharedPreferences.Editor edit=p.edit().putInt("unconfirmed",failures);
        if(failures>=3)edit.putBoolean("direct",false).putBoolean("recovered",true);
        edit.apply();
        diagnostic(reason+" Enviado convite por notificação.");
        invite();
    }
    private final BroadcastReceiver unlock=new BroadcastReceiver(){
        @Override public void onReceive(Context c,Intent i){String action=i.getAction();
            if(Intent.ACTION_SCREEN_ON.equals(action))PhraseWidget.screenOn(c);
            if(Intent.ACTION_SCREEN_OFF.equals(action)){
                handled=false;handler.removeCallbacks(checkUnlock);dismissQuestion();
            }else if(!handled){
                diagnostic(Intent.ACTION_USER_PRESENT.equals(action)?"Desbloqueio sinalizado. Verificando a tela.":"Tela acesa. Aguardando o desbloqueio.");
                scheduleCheck();
            }}
    };
    private void offer(){
        SharedPreferences p=prefs(this);
        p.edit().putLong("unlockSeen",System.currentTimeMillis()).apply();
        if(!allowed(this,CHANNEL)||!allowed(this,INVITE)){diagnostic("Notificações desativadas. Reative os canais do EntreTelas.");stopSelf();return;}
        boolean testing=p.getLong("testUntil",0)>SystemClock.elapsedRealtime();
        p.edit().remove("testUntil").apply();
        if(Main.visible>0 && !testing){diagnostic("O EntreTelas já estava em primeiro plano. Para testar aqui, use Testar próximo desbloqueio.");return;}
        if(audioBusy()){diagnostic("Desafio adiado porque o aparelho indicou chamada, alarme ou áudio em uso.");return;}
        long now=System.currentTimeMillis(),last=p.getLong("last",0);
        if(!testing && now>=last && now-last<p.getInt("interval",30)*60000L){diagnostic("Desafio adiado pelo intervalo mínimo configurado.");return;}
        p.edit().putLong("last",now).apply();
        if(!p.getBoolean("direct",false)){diagnostic("Modo de convite ativo. Notificação enviada.");invite();return;}
        if(!Settings.canDrawOverlays(this)){diagnostic("Falta permitir Aparecer sobre outros apps. Notificação enviada.");invite();return;}
        dismissQuestion();
        getSystemService(NotificationManager.class).cancel(2);
        window=new QuestionWindow(this,handler);
        try{
            diagnostic("Abrindo a janela da pergunta.");
            window.show();handler.postDelayed(checkContext,1000);
        }catch(RuntimeException ex){windowFailed("Falha ao criar a janela ("+ex.getClass().getSimpleName()+").");}
    }
    private void invite(){
        Intent open=new Intent(this,Challenge.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        PendingIntent tap=PendingIntent.getActivity(this,2,open,PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
        Notification n=new Notification.Builder(this,INVITE).setSmallIcon(R.drawable.mark).setContentTitle("Uma pergunta de inglês").setContentText("Toque para praticar no seu ritmo.").setContentIntent(tap).setAutoCancel(true).setTimeoutAfter(600000).build();
        getSystemService(NotificationManager.class).notify(2,n);
    }
    @Override public int onStartCommand(Intent intent,int flags,int id){
        if(intent==null || PAUSE.equals(intent.getAction())){stopSelf();return START_NOT_STICKY;}
        channels(this);
        PendingIntent pause=PendingIntent.getService(this,1,new Intent(this,Monitor.class).setAction(PAUSE),PendingIntent.FLAG_IMMUTABLE);
        PendingIntent manage=PendingIntent.getActivity(this,3,new Intent(this,Main.class),PendingIntent.FLAG_IMMUTABLE);
        Notification n=new Notification.Builder(this,CHANNEL).setSmallIcon(R.drawable.mark).setContentTitle("Prática ao desbloquear ativa").setContentText("Toque para configurar ou use Pausar.").setContentIntent(manage).setOngoing(true).addAction(0,"Pausar",pause).build();
        startForeground(1,n);
        if(!registered){
            IntentFilter filter=new IntentFilter(Intent.ACTION_USER_PRESENT);
            // System navigation changes the underlying app, not the outcome of a study session.
            filter.addAction(Intent.ACTION_SCREEN_ON);filter.addAction(Intent.ACTION_SCREEN_OFF);
            if(Build.VERSION.SDK_INT>=33)registerReceiver(unlock,filter,Context.RECEIVER_NOT_EXPORTED);else registerReceiver(unlock,filter);
            registered=true;diagnostic("Monitor iniciado. Aguardando o próximo desbloqueio.");
        }
        running=true; return START_NOT_STICKY;
    }
    @Override public void onDestroy(){running=false;handler.removeCallbacksAndMessages(null);dismissQuestion();prefs(this).edit().remove("testUntil").apply();if(registered)unregisterReceiver(unlock);getSystemService(NotificationManager.class).cancel(2);stopForeground(STOP_FOREGROUND_REMOVE);super.onDestroy();}
    @Override public IBinder onBind(Intent i){return null;}
}
