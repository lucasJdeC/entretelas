package br.com.entretelas.ingles;

import android.app.*;
import android.content.*;
import java.time.*;
import org.json.JSONObject;

public final class ReminderCenter extends BroadcastReceiver {
    private static final String STORE="reminder-center", ACTION="reminder.check";
    private static final String[] TYPES={"words","reading","expiry","review","pet","idle"};
    private static final int[] TIMES={600,600,540,1080,1140,1020};
    private static final int[] PERIODS={1,14,1,1,1,3};
    private static final int[] IDS={21021,14016,24102,24103,24104,24105};
    private static final String[] TITLES={"Palavras da semana","Hora de reler seu trecho","Acesso perto do fim","Revisões pendentes","Seu companheiro","Que tal voltar a praticar?"};
    private static final String[] TEXTS={"Reveja as palavras que consultou ou copie a lista.","Grave uma nova leitura e compare com a anterior.","Veja os ambientes que vencem em breve.","Reveja as questões que você errou.","Passe para alimentar seu companheiro.","Uma rodada curta de inglês está disponível."};
    private static SharedPreferences prefs(Context c){return c.getSharedPreferences(STORE,0);}
    private static SharedPreferences words(Context c){return c.getSharedPreferences("weekly-words",0);}
    private static boolean enabled(Context c,int i){
        if(i==0)return words(c).getBoolean("enabled",false);
        if(i==1)return Reading.prefs(c).getBoolean("reminders",false);
        return prefs(c).getBoolean(TYPES[i],false);
    }
    static int period(Context c,int i){return prefs(c).getInt(TYPES[i]+"Days",PERIODS[i]);}
    static int minute(Context c,int i){return prefs(c).getInt(TYPES[i]+"Time",TIMES[i]);}
    static String options(Context c){
        JSONObject obj=new JSONObject();
        try{
            obj.put("limit",prefs(c).getInt("limit",2));
            obj.put("allowed",c.getSystemService(NotificationManager.class).areNotificationsEnabled());
            for(int i=0;i<TYPES.length;i++){
                obj.put(TYPES[i],enabled(c,i));
                obj.put(TYPES[i]+"Days",period(c,i));
                obj.put(TYPES[i]+"Time",minute(c,i));
            }
        }catch(org.json.JSONException ignored){}
        return obj.toString();
    }
    static synchronized void change(Context c,String key,int value){
        SharedPreferences.Editor edit=prefs(c).edit();
        if("limit".equals(key)&&value>=1&&value<=6)edit.putInt(key,value);
        for(int i=0;i<TYPES.length;i++){
            if(key.equals(TYPES[i]+"Time")&&value>=0&&value<1440)edit.putInt(key,value);
            if(key.equals(TYPES[i]+"Days")&&value>=1&&value<=(i==0?7:30))edit.putInt(key,value);
            if(key.equals(TYPES[i])){
                if(value==0)c.getSystemService(NotificationManager.class).cancel(IDS[i]);
                if(i==1)Reading.prefs(c).edit().putBoolean("reminders",value==1).apply();
                if(i>=2)edit.putBoolean(key,value==1);
                if(value==1&&i==5)edit.putLong("idleStart",LocalDate.now().toEpochDay());
            }
        }
        edit.apply();
        schedule(c);
    }
    static synchronized void snapshot(Context c,long review,String fed,String studied,long cafe,long garden,long cabin){
        SharedPreferences p=prefs(c);
        if(review==p.getLong("reviewAt",0)&&fed.equals(p.getString("fed",""))&&studied.equals(p.getString("studied",""))
            &&cafe==p.getLong("cafe",0)&&garden==p.getLong("garden",0)&&cabin==p.getLong("cabin",0))return;
        p.edit().putLong("reviewAt",review).putString("fed",fed).putString("studied",studied)
            .putLong("cafe",cafe).putLong("garden",garden).putLong("cabin",cabin).apply();
        schedule(c);
    }
    private static long dayOf(long time){return Instant.ofEpochMilli(time).atZone(ZoneId.systemDefault()).toLocalDate().toEpochDay();}
    private static long expiry(SharedPreferences p,long now,long day,int ahead){
        long first=Long.MAX_VALUE;
        for(String id:new String[]{"cafe","garden","cabin"}){
            long end=p.getLong(id,0);
            if(end>now&&dayOf(end)-day<=ahead&&end>p.getLong("sentExpiry",0))first=Math.min(first,end);
        }
        return first==Long.MAX_VALUE?0:first;
    }
    private static boolean eligible(Context c,int i,long now,LocalDate date){
        SharedPreferences p=prefs(c);
        long day=date.toEpochDay();
        int days=period(c,i);
        switch(i){
            case 0:
                long latest=words(c).getLong("latest",0);
                return latest>words(c).getLong("sent",0)&&day-dayOf(latest)<=7&&date.getDayOfWeek().getValue()==days;
            case 1:
                long due=Reading.reminderAt(c);
                return due>0&&due<=now&&Reading.prefs(c).getLong("notified",0)!=due;
            case 2:return expiry(p,now,day,days)>0;
            case 3:return p.getLong("reviewAt",0)>0&&p.getLong("reviewAt",0)<=now;
            case 4:return !p.getString("fed","").isEmpty()&&!date.toString().equals(p.getString("fed",""));
            case 5:
                String last=p.getString("studied","");
                long start=last.isEmpty()?p.getLong("idleStart",day):LocalDate.parse(last).toEpochDay();
                return day-start>=days&&p.getLong("idleSent",-1)!=start;
            default:return false;
        }
    }
    static synchronized void schedule(Context c){
        SharedPreferences p=prefs(c);
        ZonedDateTime now=ZonedDateTime.now();
        AlarmManager alarms=c.getSystemService(AlarmManager.class);
        PendingIntent alarm=PendingIntent.getBroadcast(c,24100,new Intent(c,ReminderCenter.class).setAction(ACTION),PendingIntent.FLAG_IMMUTABLE);
        long next=Long.MAX_VALUE;
        long previous=p.getLong("alarm",0);
        boolean scheduled=p.getBoolean("scheduled",false);
        for(int i=0;i<TYPES.length;i++){
            if(!enabled(c,i))continue;
            if(i==0&&words(c).getLong("latest",0)<=words(c).getLong("sent",0))continue;
            if(i==2&&Math.max(p.getLong("cafe",0),Math.max(p.getLong("garden",0),p.getLong("cabin",0)))<=System.currentTimeMillis())continue;
            if(i==3&&p.getLong("reviewAt",0)==0)continue;
            if(i==4&&p.getString("fed","").isEmpty())continue;
            int m=minute(c,i);
            ZonedDateTime at=now.toLocalDate().atTime(m/60,m%60).atZone(now.getZone());
            if(!at.isAfter(now))at=at.plusDays(1);
            if(i==0)at=at.with(java.time.temporal.TemporalAdjusters.nextOrSame(DayOfWeek.of(period(c,i))));
            if(i==1){
                long due=Reading.reminderAt(c);
                if(due==0||Reading.prefs(c).getLong("notified",0)==due)continue;
                next=Math.min(next,Math.max(due,at.toInstant().toEpochMilli()));
            }else next=Math.min(next,at.toInstant().toEpochMilli());
        }
        // Keep an alarm already due while Android batches delivery.
        if(scheduled&&(previous==next||previous<=System.currentTimeMillis()))return;
        if(next==Long.MAX_VALUE)alarms.cancel(alarm);
        else alarms.set(AlarmManager.RTC_WAKEUP,next,alarm);
        p.edit().putLong("alarm",next).putBoolean("scheduled",true).apply();
    }
    private static boolean post(Context c,int i){
        NotificationManager manager=c.getSystemService(NotificationManager.class);
        String channel=i==0?"weekly-words":i==1?"reading-reminders":"study-"+TYPES[i];
        manager.createNotificationChannel(new NotificationChannel(channel,TITLES[i],NotificationManager.IMPORTANCE_DEFAULT));
        if(manager.getNotificationChannel(channel).getImportance()==NotificationManager.IMPORTANCE_NONE)return false;
        Intent intent=i==1?new Intent(c,Reading.class):new Intent(c,Main.class).setAction(i==0?VocabularyReminder.OPEN:STORE+"."+TYPES[i]);
        PendingIntent open=PendingIntent.getActivity(c,IDS[i],intent,PendingIntent.FLAG_IMMUTABLE);
        String message=TEXTS[i];
        if(i==2){
            SharedPreferences p=prefs(c);
            long end=expiry(p,System.currentTimeMillis(),LocalDate.now().toEpochDay(),period(c,i));
            String place=end==p.getLong("garden",0)?"Jardim":end==p.getLong("cabin",0)?"Cabana na montanha":"Cafeteria";
            message=place+" · Acesso até "+Instant.ofEpochMilli(end).atZone(ZoneId.systemDefault())
                .format(java.time.format.DateTimeFormatter.ofPattern("dd/MM 'às' HH:mm"));
        }
        Notification.Builder b=new Notification.Builder(c,channel).setSmallIcon(R.drawable.mark).setContentTitle(TITLES[i])
            .setContentText(message).setContentIntent(open).setAutoCancel(true);
        if(i==1)b.addAction(0,"Lembrar amanhã",ReadingReminder.action(c,"tomorrow"));
        manager.notify(IDS[i],b.build());
        return true;
    }
    static String destination(Intent intent){
        for(String type:TYPES)if((STORE+"."+type).equals(intent.getAction()))return type;
        return "";
    }
    @Override public void onReceive(Context c,Intent intent){
        synchronized(ReminderCenter.class){
            SharedPreferences p=prefs(c);
            long scheduled=p.getLong("alarm",0);
            p.edit().remove("scheduled").apply();
            if(ACTION.equals(intent.getAction())&&c.getSystemService(NotificationManager.class).areNotificationsEnabled()){
                ZonedDateTime now=ZonedDateTime.now();
                long today=now.toLocalDate().toEpochDay(),time=now.toInstant().toEpochMilli();
                int count=p.getLong("date",-1)==today?p.getInt("count",0):0;
                for(int i=0;i<TYPES.length&&count<p.getInt("limit",2);i++){
                    int m=minute(c,i);
                    long at=now.toLocalDate().atTime(m/60,m%60).atZone(now.getZone()).toInstant().toEpochMilli();
                    int gap=i==3||i==4?period(c,i):1;
                    if(!enabled(c,i)||at<scheduled||at>time||today-p.getLong("last-"+i,-100)<gap||!eligible(c,i,time,now.toLocalDate()))continue;
                    try{if(!post(c,i))continue;}catch(SecurityException ignored){break;}
                    SharedPreferences.Editor edit=p.edit().putLong("date",today).putInt("count",++count).putLong("last-"+i,today);
                    if(i==0)words(c).edit().putLong("sent",words(c).getLong("latest",0)).apply();
                    if(i==1)Reading.prefs(c).edit().putLong("notified",Reading.reminderAt(c)).apply();
                    if(i==2)edit.putLong("sentExpiry",expiry(p,time,today,period(c,i)));
                    if(i==5){
                        String last=p.getString("studied","");
                        edit.putLong("idleSent",last.isEmpty()?p.getLong("idleStart",today):LocalDate.parse(last).toEpochDay());
                    }
                    edit.apply();
                }
            }
            schedule(c);
        }
    }
}
