package br.com.entretelas.ingles;

import android.app.*;
import android.content.*;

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
        c.getSystemService(AlarmManager.class).cancel(alarm);
        if(!prefs.getBoolean("enabled",false)||prefs.getLong("latest",0)==0)c.getSystemService(NotificationManager.class).cancel(ID);
        ReminderCenter.schedule(c);
    }
    @Override public void onReceive(Context c,Intent intent){schedule(c);}
}
