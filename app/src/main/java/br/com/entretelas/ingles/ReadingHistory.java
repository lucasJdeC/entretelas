package br.com.entretelas.ingles;

import java.io.File;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Groups the existing saved takes in newest-first order without rewriting audio or passage files. */
final class ReadingHistory {
    final Map<String,List<File>> passages=new LinkedHashMap<>();
    final List<File> unknown=new ArrayList<>();

    ReadingHistory(File[] newestFirst){
        for(File take:newestFirst){
            try{
                String text=new String(Files.readAllBytes(new File(take,"passage.txt").toPath()),StandardCharsets.UTF_8).trim();
                text=text.replaceAll("\\s+"," ");
                if(!text.isEmpty()){
                    passages.computeIfAbsent(text,k->new ArrayList<>()).add(take);
                    continue;
                }
            }catch(IOException ignored){}
            unknown.add(take);
        }
    }

    List<File> readings(String passage){
        return passages.getOrDefault(passage,Collections.emptyList());
    }
}
