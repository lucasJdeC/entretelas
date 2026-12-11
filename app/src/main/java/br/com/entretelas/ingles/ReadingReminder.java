package br.com.entretelas.ingles;

import android.app.*;
import android.content.*;

public final class ReadingReminder extends BroadcastReceiver {
    private static final int ID=14016;
    private static final String CHANNEL="reading-reminders";
    private static PendingIntent action(Context c,String name){
        return PendingIntent.getBroadcast(c,ID,new Intent(c,ReadingReminder.class).setAction(name),PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
    }
    static void schedule(Context c){
        AlarmManager alarms=c.getSystemService(AlarmManager.class);
        PendingIntent alarm=action(c,"remind");
        alarms.cancel(alarm);
        long when=Reading.reminderAt(c);
        if(when==0 || Reading.prefs(c).getLong("notified",0)!=when)c.getSystemService(NotificationManager.class).cancel(ID);
        if(when>0 && Reading.prefs(c).getLong("notified",0)!=when)
            alarms.set(AlarmManager.RTC_WAKEUP,Math.max(System.currentTimeMillis(),when),alarm);
    }
    @Override public void onReceive(Context c,Intent intent){
        if("tomorrow".equals(intent.getAction())){Reading.later(c);return;}
        if(!"remind".equals(intent.getAction())){schedule(c);return;}
        long when=Reading.reminderAt(c);
        if(when==0 || when>System.currentTimeMillis() || Reading.prefs(c).getLong("notified",0)==when){schedule(c);return;}
        NotificationManager manager=c.getSystemService(NotificationManager.class);
        manager.createNotificationChannel(new NotificationChannel(CHANNEL,"Leitura em voz alta",NotificationManager.IMPORTANCE_DEFAULT));
        if(!manager.areNotificationsEnabled())return;
        PendingIntent open=PendingIntent.getActivity(c,ID,new Intent(c,Reading.class),PendingIntent.FLAG_IMMUTABLE);
        manager.notify(ID,new Notification.Builder(c,CHANNEL).setSmallIcon(R.drawable.mark)
            .setContentTitle("Hora de reler seu trecho").setContentText("Grave uma nova leitura e compare com a anterior.")
            .setContentIntent(open).setAutoCancel(true).addAction(0,"Abrir leitura",open)
            .addAction(0,"Lembrar amanhã",action(c,"tomorrow")).build());
        Reading.prefs(c).edit().putLong("notified",when).apply();
    }
}
