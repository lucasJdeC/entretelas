package br.com.entretelas.ingles;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import java.util.Calendar;

public final class SeasonalIcon extends BroadcastReceiver {
    static void sync(Context context) {
        Calendar next = Calendar.getInstance();
        boolean december = next.get(Calendar.MONTH) == Calendar.DECEMBER;
        boolean festive = december || (next.get(Calendar.MONTH) == Calendar.JANUARY
                && next.get(Calendar.DAY_OF_MONTH) <= 15);
        select(context, festive ? "DecemberIcon" : "OriginalIcon", true);
        select(context, festive ? "OriginalIcon" : "DecemberIcon", false);
        next.set(next.get(Calendar.YEAR) + (december ? 1 : 0),
                festive ? Calendar.JANUARY : Calendar.DECEMBER, festive ? 16 : 1, 0, 0, 0);
        next.set(Calendar.MILLISECOND, 0);
        PendingIntent update = PendingIntent.getBroadcast(context, 0,
                new Intent(context, SeasonalIcon.class), PendingIntent.FLAG_IMMUTABLE);
        context.getSystemService(AlarmManager.class).set(AlarmManager.RTC, next.getTimeInMillis(), update);
    }

    private static void select(Context context, String alias, boolean enabled) {
        PackageManager pm = context.getPackageManager();
        ComponentName name = new ComponentName(context, context.getPackageName() + "." + alias);
        int state = enabled ? PackageManager.COMPONENT_ENABLED_STATE_ENABLED : PackageManager.COMPONENT_ENABLED_STATE_DISABLED;
        if (pm.getComponentEnabledSetting(name) != state)
            pm.setComponentEnabledSetting(name, state, PackageManager.DONT_KILL_APP);
    }

    @Override public void onReceive(Context context, Intent intent) { sync(context); }
}
