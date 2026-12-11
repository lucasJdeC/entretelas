package br.com.entretelas.ingles;

import android.app.*;
import android.content.*;
import java.time.*;

public final class VocabularyReminder extends BroadcastReceiver {
    private static final int ID=21021;
    private static final String CHANNEL="weekly-words";
    static final String OPEN="br.com.entretelas.ingles.WEEKLY_WORDS";
    static void update(Context c,boolean enabled,long latest){
        c.getSharedPreferences(CHANNEL,0).edit().putBoolean("enabled",enabled).putLong("latest",latest).apply();
        schedule(c);
    }
    private static void schedule(Context c){
        SharedPreferences prefs=c.getSharedPreferences(CHANNEL,0);
        PendingIntent alarm=PendingIntent.getBroadcast(c,ID,new Intent(c,VocabularyReminder.class).setAction(CHANNEL),PendingIntent.FLAG_IMMUTABLE);
        AlarmManager manager=c.getSystemService(AlarmManager.class);
        manager.cancel(alarm);
        if(!prefs.getBoolean("enabled",false)||prefs.getLong("latest",0)<=prefs.getLong("sent",0)){
            if(!prefs.getBoolean("enabled",false)||prefs.getLong("latest",0)==0)c.getSystemService(NotificationManager.class).cancel(ID);
            return;
        }
        ZonedDateTime now=ZonedDateTime.now();
        ZonedDateTime monday=now.with(java.time.temporal.TemporalAdjusters.nextOrSame(DayOfWeek.MONDAY)).withHour(10).withMinute(0).withSecond(0).withNano(0);
        if(!monday.isAfter(now))monday=monday.plusWeeks(1);
        manager.set(AlarmManager.RTC_WAKEUP,monday.toInstant().toEpochMilli(),alarm);
    }
    @Override public void onReceive(Context c,Intent intent){
        SharedPreferences prefs=c.getSharedPreferences(CHANNEL,0);
        if(CHANNEL.equals(intent.getAction())&&prefs.getBoolean("enabled",false)){
            long latest=prefs.getLong("latest",0);
            NotificationManager manager=c.getSystemService(NotificationManager.class);
            if(latest>prefs.getLong("sent",0) && latest>=System.currentTimeMillis()-7L*86400000 && manager.areNotificationsEnabled()){
                manager.createNotificationChannel(new NotificationChannel(CHANNEL,"Palavras da semana",NotificationManager.IMPORTANCE_DEFAULT));
                PendingIntent open=PendingIntent.getActivity(c,ID,new Intent(c,Main.class).setAction(OPEN),PendingIntent.FLAG_IMMUTABLE);
                manager.notify(ID,new Notification.Builder(c,CHANNEL).setSmallIcon(R.drawable.mark)
                    .setContentTitle("Palavras da semana").setContentText("Reveja as palavras que consultou ou copie a lista para seu grupo.")
                    .setContentIntent(open).setAutoCancel(true).build());
            }
            prefs.edit().putLong("sent",latest).apply();
        }
        schedule(c);
    }
}
