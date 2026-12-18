package br.com.entretelas.ingles;

import android.app.*;
import android.content.*;

public final class ReadingReminder extends BroadcastReceiver {
    private static final int ID=14016;
    static PendingIntent action(Context c,String name){
        return PendingIntent.getBroadcast(c,ID,new Intent(c,ReadingReminder.class).setAction(name),PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
    }
    static void schedule(Context c){
        c.getSystemService(AlarmManager.class).cancel(action(c,"remind"));
        if(Reading.reminderAt(c)==0||Reading.prefs(c).getLong("notified",0)==0)c.getSystemService(NotificationManager.class).cancel(ID);
        ReminderCenter.schedule(c);
    }
    @Override public void onReceive(Context c,Intent intent){
        if("tomorrow".equals(intent.getAction()))Reading.later(c);
        else schedule(c);
    }
}
