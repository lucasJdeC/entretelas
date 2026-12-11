package br.com.entretelas.ingles;

import android.app.PendingIntent;
import android.app.AlarmManager;
import android.app.job.JobScheduler;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Typeface;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.text.SpannableString;
import android.text.Spanned;
import android.text.style.StyleSpan;
import android.widget.RemoteViews;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;
import java.util.concurrent.TimeUnit;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Random;

public final class PhraseWidget extends AppWidgetProvider {
    static final String OPEN="br.com.entretelas.ingles.OPEN_PHRASE";
    private static final String ROTATE="br.com.entretelas.ingles.ROTATE_PHRASE";
    private static final Handler timer=new Handler(Looper.getMainLooper());
    private static Runnable pendingTest;
    private static final String[][] SAMPLES={
        {"Take your time.","Vá com calma."},
        {"I usually walk home with my sister after school.","Geralmente volto da escola a pé com a minha irmã."},
        {"When it rains on Saturday, we make hot chocolate and read together by the window.","Quando chove no sábado, fazemos chocolate quente e lemos juntos perto da janela."},
        {"See you soon!","Até breve!"},
        {"We can meet at the park after lunch.","Podemos nos encontrar no parque depois do almoço."},
        {"My friend takes the early bus because she likes to get to class before everyone else.","Minha amiga pega o ônibus cedo porque gosta de chegar à aula antes de todo mundo."}
    };
    static JSONArray samples(){
        JSONArray rows=new JSONArray();
        for(String[] pair:SAMPLES)rows.put(new JSONArray().put(pair[0]).put(pair[1]));
        return rows;
    }
    private static SharedPreferences prefs(Context c){return c.getSharedPreferences("phrase-widget",0);}
    private static JSONObject config(Context c){
        try{return new JSONObject(prefs(c).getString("config","{}"));}catch(JSONException ignored){return new JSONObject();}
    }
    static synchronized void save(Context c,String raw){
        if(raw==null || raw.length()>262144 || raw.equals(prefs(c).getString("config","")))return;
        try{
            JSONObject next=new JSONObject(raw),old=config(c);
            SharedPreferences.Editor edit=prefs(c).edit().putString("config",raw);
            cancelTest();
            edit.remove("testAt");
            boolean sourceChanged=!old.optString("source","sample").equals(next.optString("source","sample"))
                    || !old.optString("mode","phrases").equals(next.optString("mode","phrases"));
            if(sourceChanged)edit.putInt("index",0);
            if(sourceChanged || old.optInt("hours",1)!=next.optInt("hours",1)){
                edit.putLong("since",System.currentTimeMillis());

            }
            edit.apply();
            refresh(c);
        }catch(JSONException ignored){}
    }
    private static void cancelTest(){
        if(pendingTest!=null)timer.removeCallbacks(pendingTest);
        pendingTest=null;
    }
    private static JSONArray rows(JSONObject settings){
        if(!"custom".equals(settings.optString("mode")) && "sample".equals(settings.optString("source","sample")))return samples();
        JSONArray rows=settings.optJSONArray("rows");
        return rows==null?new JSONArray():rows;
    }
    static synchronized String testRotation(Context context){
        Context c=context.getApplicationContext();
        if(AppWidgetManager.getInstance(c).getAppWidgetIds(new ComponentName(c,PhraseWidget.class)).length==0)
            return "Adicione o widget ao celular antes de testar.";
        if(rows(config(c)).length()<2)return "O teste precisa de pelo menos duas frases.";
        long now=System.currentTimeMillis();
        if(prefs(c).getLong("testAt",0)>now)return "O teste já está em andamento.";
        cancelTest();
        prefs(c).edit().putLong("testAt",now+10000).apply();
        refresh(c);
        pendingTest=()->refresh(c);
        timer.postDelayed(pendingTest,10000);
        return "Teste iniciado. Bloqueie a tela e acenda-a após 10 segundos. O Android pode adiar a troca em repouso.";
    }
    private static PendingIntent alarmIntent(Context c){
        return PendingIntent.getBroadcast(c,0,new Intent(c,PhraseWidget.class).setAction(ROTATE),
            PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
    }
    private static void stop(Context c){
        cancelTest();
        prefs(c).edit().remove("testAt").remove("nextAt").apply();
        c.getSystemService(AlarmManager.class).cancel(alarmIntent(c));
    }
    static synchronized void screenOn(Context c){
        long next=prefs(c).getLong("nextAt",0);
        if(next>0 && System.currentTimeMillis()>=next)refresh(c);
    }
    @Override public void onReceive(Context c,Intent intent){
        String action=intent.getAction();
        if(Intent.ACTION_MY_PACKAGE_REPLACED.equals(action)||Intent.ACTION_BOOT_COMPLETED.equals(action)){
            // Migrate the persisted periodic job used through V1.4.
            c.getSystemService(JobScheduler.class).cancel(11101);
            refresh(c);
        }else if(ROTATE.equals(action)||Intent.ACTION_TIME_CHANGED.equals(action)){
            refresh(c);
        }else super.onReceive(c,intent);
    }
    static synchronized void refresh(Context c){
        AppWidgetManager manager=AppWidgetManager.getInstance(c);
        int[] ids=manager.getAppWidgetIds(new ComponentName(c,PhraseWidget.class));

        if(ids.length==0){stop(c);return;}
        JSONObject settings=config(c);
        int hours=settings.optInt("hours",1);
        if(hours!=3 && hours!=6 && hours!=24)hours=1;
        long period=TimeUnit.HOURS.toMillis(hours);
        JSONArray rows=rows(settings);
        int count=rows.length();
        SharedPreferences store=prefs(c);
        long now=System.currentTimeMillis(),since=store.getLong("since",0);
        boolean rotating=count>1 && !"custom".equals(settings.optString("mode"));
        long testAt=store.getLong("testAt",0);
        int index=Math.floorMod(store.getInt("index",0),Math.max(1,count));
        PhraseDeadline tick=new PhraseDeadline(now,since,period,testAt,rotating);
        if(tick.advance)index=(index+1)%count;
        SharedPreferences.Editor state=store.edit().putLong("since",tick.since).putInt("index",index);
        if(tick.testAt==0){state.remove("testAt");cancelTest();}
        state.putLong("nextAt",tick.nextAt).apply();
        AlarmManager alarms=c.getSystemService(AlarmManager.class);
        if(tick.nextAt==0)alarms.cancel(alarmIntent(c));
        else alarms.setAndAllowWhileIdle(AlarmManager.RTC,tick.nextAt,alarmIntent(c));
        if(count>1){
            long seed=store.getLong("shuffleSeed",0);
            if(seed==0){seed=System.nanoTime();store.edit().putLong("shuffleSeed",seed).apply();}
            ArrayList<Integer> order=new ArrayList<>(count);
            for(int i=0;i<count;i++)order.add(i);
            Collections.shuffle(order,new Random(seed));
            index=order.get(index);
        }
        JSONArray pair=count>0?rows.optJSONArray(index):null;
        String en=pair==null?"Escolha frases em Ajustes → Frase da vez.":pair.optString(0);
        String pt=pair!=null && settings.optBoolean("bilingual",true)?pair.optString(1):"";
        String full=pt.isEmpty()?en:en+"\n"+pt;
        SpannableString styled=new SpannableString(full);
        styled.setSpan(new StyleSpan(Typeface.BOLD),0,en.length(),Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
        String appearance=settings.optString("appearance","lightText");
        int layout="greenCard".equals(appearance)?R.layout.phrase_widget_card:R.layout.phrase_widget;
        RemoteViews view=new RemoteViews(c.getPackageName(),layout);
        view.setTextColor(R.id.phrase_text,"darkText".equals(appearance)?0xff192324:0xfffff9ec);
        view.setTextViewText(R.id.phrase_text,styled);
        boolean custom="custom".equals(settings.optString("mode"));
        JSONArray selection=new JSONArray().put(custom || pair==null?"editor":"save");
        if(!custom && pair!=null)selection.put(en).put(pair.optString(1)).put(pair.optInt(2,0));
        String snapshot=selection.toString();
        // Keep each rendered phrase's click target independent of the next alarm.
        String key=java.util.UUID.nameUUIDFromBytes(snapshot.getBytes(java.nio.charset.StandardCharsets.UTF_8)).toString();
        Intent open=new Intent(c,Main.PhraseEntry.class).setAction(OPEN)
                .setData(android.net.Uri.parse("entretelas://phrase/"+key)).putExtra("selection",snapshot);
        view.setOnClickPendingIntent(R.id.phrase_text,PendingIntent.getActivity(c,0,open,PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT));
        store.edit().putString("visible",full).apply();
        manager.updateAppWidget(ids,view);
    }
    static String visible(Context c){return prefs(c).getString("visible","");}
    @Override public void onUpdate(Context c,AppWidgetManager manager,int[] ids){refresh(c);}
    @Override public void onAppWidgetOptionsChanged(Context c,AppWidgetManager manager,int id,Bundle options){refresh(c);}
    @Override public void onDisabled(Context c){synchronized(PhraseWidget.class){stop(c);}}
}
