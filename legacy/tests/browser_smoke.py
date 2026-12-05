"""Headless Chromium smoke/regression. Uses set_content and in-memory storage because this sandbox blocks file:// and localhost navigation. Run after npm run build. Requires Python Playwright and Chromium."""
import os
import json
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
HTML=(ROOT/'dist/MedStudy_Hub_4_4_0.html').read_text()
# A controlled storage implementation allows application logic to execute in an originless page.
INIT='<script>const mem=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v)}});'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
    page=b.new_page(viewport={'width':1280,'height':900});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_content(HTML.replace('<script>',INIT,1),wait_until='load')
    counts=page.evaluate('({chapters:topics.length,questions:totalQuestions,editorial:Object.keys(editorial31).length})')
    expected = json.loads((ROOT/'dist/content-report.json').read_text())
    assert counts == {'chapters': expected['chapters'], 'questions': expected['questions'], 'editorial': expected['editorialQuestions']}
    consulted = page.evaluate('topicRecords.filter(topic=>topic.provenance.acervoConsultado).length')
    print('PASS: dashboard and content counts',counts)
    page.evaluate('library()');assert 'Biblioteca médica' in page.locator('#content').inner_text()
    page.set_viewport_size({'width':390,'height':844})
    for i in range(counts['chapters']):
        page.evaluate(f'openStudy32({i})');assert page.locator(f'#quiz{i}').count()==1;assert page.locator(f'#drugs{i}').count()==1;assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    print('PASS: all chapters (theory, pharmacology, questions) at 390px')
    page.evaluate('bankForTopic32(0)');assert page.locator('#bTopic').input_value()=='Asma e DPOC'
    available = page.evaluate('topics[0][3].length')
    assert f'{available} questões' in page.locator('#bCount').inner_text()
    page.select_option('#bReview','enhanced');assert page.evaluate('filtered3().length') >= 3;page.click('#bStart')
    page.evaluate('document.querySelector(`input[name=bankAnswer][value="${(session3[pos3].q[2].indexOf(session3[pos3].q[1])+1)%4}"]`).checked=true');page.click('#submit3');assert 'Resposta incorreta' in page.locator('#result3').inner_text();assert 'Análise científica das alternativas' in page.locator('#result3').inner_text();assert page.evaluate('attempts3.length')==1
    page.locator('#result3').get_by_role('button',name='Revisar teoria do tema').click();assert page.locator('#quiz0').count()==1;page.evaluate('resumeSession32()');assert page.locator('#submit3').is_disabled();assert page.evaluate('attempts3.length')==1;print('PASS: linked bank, enhanced feedback, theory return/resume without duplicate attempt')
    page.evaluate('openStudy32(1)');page.locator('#q1_0 input').first.check();page.locator('#q1_0 button').first.click();assert page.evaluate('attempts3.length')==2;print('PASS: chapter answer logged exactly once')
    page.evaluate('saveNote(1,"nota de teste")');assert page.evaluate('storage4.exportBackup().state.cmA_notes_v1[topicRecords[1].id]')=='nota de teste'
    page.evaluate('showCards(0)');page.get_by_role('button',name='Revelar resposta').click();page.get_by_role('button',name='Regular · 3 dias').click();assert page.evaluate('Object.keys(cardProgress).length')==1;print('PASS: notes, flashcard scheduling and stable backup IDs')
    page.evaluate('stats3()');assert 'Por grande área' in page.locator('#content').inner_text();assert 'Por dificuldade' in page.locator('#content').inner_text();assert 'Evolução por semana' in page.locator('#content').inner_text();print('PASS: analytics')
    page.evaluate('bankForTopic32(0)');page.select_option('#bReview','enhanced');page.select_option('#bMode','Simulado');page.click('#bStart')
    for _ in range(page.evaluate('session3.length')):
        page.locator('input[name=bankAnswer]').first.check();page.click('#submit3')
    assert 'sessão encerrada' in page.locator('#content').inner_text().lower();assert page.evaluate('examHistory.length')==1;print('PASS: exam and final correction')
    pleural = page.evaluate("topicRecords.findIndex(t=>t.id==='derrame-pleural')")
    page.evaluate(f'openStudy32({pleural})')
    case_region = page.locator(f'#case{pleural}')
    assert case_region.locator('.case-box').count()==5
    first, second = [case_region.locator('.case-box').nth(i) for i in range(2)]
    second.get_by_role('button',name='Analisar decisão').click()
    assert 'Selecione uma alternativa' in second.locator('.feedback').inner_text()
    first.locator('input[value="0"]').check()
    second.locator('input[value="0"]').check()
    assert first.locator('input[value="0"]').is_checked()
    second.get_by_role('button',name='Analisar decisão').click()
    assert 'Resposta: B' in second.locator('.feedback').inner_text()
    second.locator('input[value="1"]').check()
    second.get_by_role('button',name='Analisar decisão').click()
    assert 'Decisão adequada' in second.locator('.feedback').inner_text()
    assert second.locator('.feedback a').count()==1
    page.evaluate(f'showCases({pleural})');assert page.locator('.case-box').count()==5
    page.evaluate('globalSearch("Congestão com novo achado unilateral")')
    assert page.locator('.result-card').count()==1
    print('PASS: independent case selections, feedback, references and search')
    page.evaluate(f'bankForTopic32({pleural})')
    page.select_option('#bReview','enhanced')
    assert '50 questões' in page.locator('#bCount').inner_text()
    page.evaluate(f"openStudy32({pleural}); document.querySelector('#q{pleural}_49 input').checked=true")
    page.locator(f'#q{pleural}_49 button').first.click()
    last_feedback = page.locator(f'#fb{pleural}_49')
    assert last_feedback.get_by_text('Análise científica das alternativas').count()==1
    assert '04/12/2026' in last_feedback.inner_text()
    assert page.evaluate("storage4.exportBackup().state.cmA_quiz_v2['derrame-pleural:q050']") is not None
    print('PASS: 50 editorial questions in the bank; last new question graded and stored by stable ID')
    page.get_by_role('button',name='Revisão científica',exact=True).click()
    assert page.locator('#scienceCount').inner_text()==f"1 de {counts['chapters']} capítulos"
    assert page.locator('.science-record[open] a').count()>0
    assert 'Leitura textual parcial' in page.locator('.science-record[open]').inner_text()
    page.locator('#scienceQuery').fill('')
    assert page.locator('.science-record').count()==counts['chapters']
    page.select_option('#scienceCoverage','yes')
    assert page.locator('.science-record').count()==consulted
    page.select_option('#scienceArea','Pediatria')
    consulted_pediatrics = page.evaluate('topicRecords.filter(topic=>topic.area==="Pediatria"&&topic.provenance.acervoConsultado).length')
    assert page.locator('.science-record').count()==consulted_pediatrics
    page.select_option('#scienceArea','')
    page.select_option('#scienceCoverage','no')
    assert page.locator('.science-record').count()==counts['chapters']-consulted
    page.select_option('#scienceStatus','independent-review-pending')
    assert page.locator('.science-record').count()==counts['chapters']-consulted
    page.select_option('#scienceCoverage','')
    page.locator('#scienceQuery').fill('pneumologia')
    assert 0<page.locator('.science-record').count()<counts['chapters']
    row = page.locator('.science-record',has_text='Derrame pleural')
    row.locator('summary').click()
    row.get_by_role('button',name='Abrir capítulo').click()
    assert page.locator(f'#case{pleural}').count()==1
    print('PASS: scientific registry entry points, filtering, source scopes and chapter navigation')
    for width in [320,360,390,430,768,820,1024,1280,1440,1920]:
        page.set_viewport_size({'width':width,'height':900})
        for screen in ['showPage("dashboard")','library()','bank()','stats3()','openStudy32(0)','showScienceRegistry()',f'openStudy32({pleural})']:
            page.evaluate(screen);assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(width,screen)
    print('PASS: responsive dashboard, library, bank, analytics, scientific registry and theory at 10 widths')
    assert not errors,errors;print('PASS: no JavaScript page errors')
    b.close()
