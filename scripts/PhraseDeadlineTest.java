package br.com.entretelas.ingles;

public final class PhraseDeadlineTest {
    public static void main(String[] args){
        long start=12000000;
        for(int hours:new int[]{1,3,6,24}){
            long period=hours*3600000L;
            PhraseDeadline early=new PhraseDeadline(start+period-1,start,period,0,true);
            assert !early.advance && early.nextAt==start+period;
            PhraseDeadline late=new PhraseDeadline(start+3*period+1,start,period,0,true);
            assert late.advance && late.nextAt==start+4*period;
            assert !new PhraseDeadline(start+3*period+1,late.since,period,0,true).advance;
            PhraseDeadline test=new PhraseDeadline(start+10000,start,period,start+10000,true);
            assert test.advance && test.testAt==0 && test.nextAt==start+period;
            PhraseDeadline overlap=new PhraseDeadline(start+period,start,period,start+period,true);
            assert overlap.advance && overlap.testAt==0 && overlap.nextAt==start+2*period;
            PhraseDeadline fixed=new PhraseDeadline(start+period,start,period,start+10000,false);
            assert !fixed.advance && fixed.nextAt==0 && fixed.testAt==0;
            PhraseDeadline reset=new PhraseDeadline(start-1000,start,period,0,true);
            assert !reset.advance && reset.nextAt==start-1000+period;
        }
        System.out.println("Rotação de 1/3/6/24 horas, atraso, callbacks duplicados, teste e modo fixo verificados.");
    }
}
