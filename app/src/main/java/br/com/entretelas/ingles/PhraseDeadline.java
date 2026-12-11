package br.com.entretelas.ingles;

/** Reconciles a system callback with the saved regular and test deadlines. */
final class PhraseDeadline {
    final long since, testAt, nextAt;
    final boolean advance;

    PhraseDeadline(long now,long previous,long period,long pendingTest,boolean rotating){
        long base=previous>0 && previous<=now?previous:now;
        boolean regularDue=rotating && now-base>=period;
        if(previous>now && pendingTest>0)pendingTest=now+10000;
        boolean testDue=rotating && pendingTest>0 && now>=pendingTest;
        advance=regularDue || testDue;
        since=regularDue?now-(now-base)%period:base;
        testAt=rotating && !testDue?pendingTest:0;
        long regularAt=since+period;
        nextAt=!rotating?0:testAt>0?Math.min(testAt,regularAt):regularAt;
    }
}
