# 강문식 · 보안 포트폴리오

[포트폴리오 보기](https://kang9863.github.io/security-portfolio/) · [전체 자료 검색](https://kang9863.github.io/security-portfolio/#reports) · [공개 기준](SECURITY.md)

웹과 모바일 보안을 공부하는 강문식입니다. 여러 AI 에이전트의 작업을 조율하고 제가 검토할 결과를 한곳에 모으기 위해 **AI 버그바운티 오케스트레이터 HAUNT**를 만들었습니다.

## HAUNT · AI 버그바운티 오케스트레이터

에이전트가 작업을 마쳐도 제가 결과를 검토하는 일은 남습니다. HAUNT에서는 **작업의 진행 상태**와 **검토가 필요한 항목**을 구분합니다. 진행 중인 작업은 Pipeline에서, 항목별 근거는 Findings에서, 정리한 내용은 Report에서 확인합니다.

[![HAUNT를 중심으로 연결된 AI 에이전트, 진행 상황, 결과 검토, 보고서](assets/haunt/orchestration.svg)](reports/haunt-dashboard.md)

[프로젝트 소개와 설계 결정](reports/haunt-dashboard.md) · [넓은 창](assets/haunt/dashboard-wide.png) · [분할 창](assets/haunt/dashboard-split.png)

저는 첫 화면에 어떤 정보를 남길지 정하고, 실제 사용 중 발견한 문제를 정리했습니다. Python·Textual 표시 코드와 TCSS 수정, 화면 크기별 테스트에 Codex를 활용했습니다. 공개한 화면에는 예시 데이터만 사용했습니다.

## 트러블슈팅

| 문제 | 확인한 내용 | 상태 |
| --- | --- | --- |
| [카드 아래 테두리가 잘림](reports/haunt-layout.md) | 6행짜리 영역에 7행 카드가 있었습니다. 높이와 여백을 정리해 예시 화면 하단을 45행에서 22행으로 줄였습니다. | 렌더링 확인 |
| [스크롤바 끝에 가는 선이 남음](reports/haunt-scrollbar.md) | 손잡이를 한 칸 단위로 그리고 가로·세로 드래그와 트랙 클릭을 확인했습니다. | 표시·입력 확인 |
| [상단 탭을 눌러도 전환되지 않음](reports/haunt-tab-input.md) | 별도 환경에서 좌표 단위가 다르면 클릭이 한 줄 위에 도달하는 현상을 재현했습니다. | 원래 환경 재확인 필요 |

## 학습과 개발 기록

| 주제 | 어디서 읽을 수 있나 |
| --- | --- |
| 웹·모바일 보안 | [웹 보고서 예시](reports/sql-injection-report-sample.md) · [모바일 분석 기록](reports/mobile-hacking-writeup.md) |
| AI 도구 활용 | [실행 상태와 근거 관리](reports/ai-execution-evidence.md) · [역할 분담과 검토 흐름](reports/ai-role-orchestration-design.md) |
| Python 실행 환경 | [공통 실행 설정](reports/qwen-python-runtime.md) |
| 교육 | [KISA아카데미 4개 과정 · 252시간](reports/kisa-training-certificates.md) |

교육·CTF 실습과 개인 개발 기록은 공개 가능한 범위로 한정했습니다. 실제 서비스 식별자, 인증 정보와 원본 수료증은 올리지 않습니다.

## 보고서 목록

| 보고서 | 핵심 내용 |
| --- | --- |
| [인증/로그인 로직 분석](reports/auth-login-logic-analysis.md) | 식별/인증, Hash, Salt, 세션, JWT |
| [SQL Injection](reports/sql-injection-report-sample.md) | Login Bypass, Error-Based SQLi, sqlmap 보조 검증 |
| [CVE-2021-41773](reports/cve-2021-41773-path-traversal.md) | Apache Path Traversal, URL path 처리 문제 |
| [Recon and AD Attack Path](reports/recon-ad-attack-path.md) | Nmap, SMB, LDAP, Kerberos, BloodHound |
| [BOF02 ret2libc](reports/system-hacking-writeup.md) | Stack BOF, libc leak, ret2libc |
| [BOF01](reports/bof01-writeup.md) | offset 계산, RET overwrite, ret2win 기본 |
| [BOF11](reports/bof11-ida-gdb-writeup.md) | IDA 정적 분석, GDB offset 검증 |
| [THM The Cod Caper](reports/thm-cod-caper-writeup.md) | SQLi, SSH key, BOF, John |
| [XSS](reports/xss-report-sample.md) | Reflected, Stored, DOM XSS |
| [THM Blue](reports/htb-blue-writeup.md) | MS17-010, EternalBlue, SYSTEM |
| [THM ICE](reports/thm-ice-windows-privesc.md) | UAC Bypass, migrate, kiwi, credential dump |
| [HTB Forest](reports/htb-forest-writeup.md) | AS-REP Roasting, WriteDACL, DCSync |
| [DreamHack XSS](reports/dreamhack-xss-writeup.md) | xss-1/2, 필터 우회, CSRF, admin bot |
| [HTB Spookifier](reports/htb-spookifier-ssti.md) | Flask/Mako SSTI, template expression execution |
| [HTB Search](reports/htb-search-writeup.md) | Kerberoast, Password Spray, PFX/PSWA, gMSA |
| [DreamHack Dream Casino](reports/dreamhack-dream-casino.md) | MT19937 난수 예측 |
| [Reversing Solver](reports/reversing-solver-writeup.md) | IDA, XOR, S-box, Python solver |
| [Mobile App Security](reports/mobile-hacking-writeup.md) | jadx-gui, Frida, UnCrackable, AndroGoat |
| [Nessus / IDS](reports/nessus-ids-practice.md) | Nessus, Snort, Suricata, YARA, Sigma |
| [Windows LPE](reports/windows-lpe-topic1.md) | Access Token, Integrity Level, UAC, 서비스 권한 |
| [THM Linux 권한 상승 복습](reports/thm-linux-privesc-review.md) | Bounty Hacker, LazyAdmin, RootMe |
| [웹 퍼징/XSS/IDOR 복습](reports/web-fuzzing-xss-review-notes.md) | ffuf, gobuster, vHost, XSS 재현, IDOR |
| [AI/MCP Workflow](reports/ai-mcp-bughunting-workflow.md) | HexStrike, MCP, Codex/Cursor, OSINT self-audit |
| [B트랙 학습 맵](reports/b-track-learning-map.md) | 전체 학습 축과 포트폴리오 연결 |
| [KISA 수료 내역](reports/kisa-training-certificates.md) | KISA아카데미 교육 이수 내용 |
| [실습 범위와 보안 원칙](SECURITY.md) | 공개 범위, 마스킹 기준, 윤리 원칙 |

---

## 치트시트

- [실전 사용 치트시트](cheatsheets/field-cheatsheet.md)
- [Web Pentest Checklist](cheatsheets/web-pentest-checklist.md)
- [Web Pentest Commands](cheatsheets/web-pentest-commands.md)
- [Nmap Commands](cheatsheets/nmap-commands.md)
- [Pwn Checklist](cheatsheets/pwn-checklist.md)
- [GDB / pwndbg](cheatsheets/gdb-pwndbg.md)
- [IDA Free / 바이너리 분석](cheatsheets/ida-shortcuts.md)

---

## AI 도구와 프로젝트 기록

- [OWASP Juice Shop 팀 프로젝트와 AI 도구 활용](reports/juice-shop-team-project.md)
- [Multi LLM MCP 분석 워크벤치 구성](reports/multi-llm-mcp-workbench.md)
- [Qwen Python 런처와 공통 실행 설정](reports/qwen-python-runtime.md)
- [Claude Hub와 로컬 LLM 보안 분석 구성](reports/claude-local-orchestration.md)
- [AI 도구의 실행 상태와 증거 관리](reports/ai-execution-evidence.md)
- [AI 역할 분담과 검토 흐름 설계](reports/ai-role-orchestration-design.md)
- [AI 퀀트 오케스트레이터 구조 설계](reports/ai-quant-orchestrator-design.md)

## 구성

| 경로 | 설명 |
| --- | --- |
| `index.html` | 포트폴리오 메인 페이지 |
| `viewer.html` | Markdown 문서 뷰어 |
| `catalog.json` | 전체 문서 제목·분류·검색 메타데이터 |
| `content/` | 본문 HTML 문서와 목차 뷰어 입력 |
| `reports/` | 보고서·개발기·문제 해결 기록 |
| `cheatsheets/` | 실습 중 사용한 명령어와 체크리스트 |
| `assets/` | 보고서 이미지와 예시 화면 |
| `SECURITY.md` | 실습 범위와 윤리 기준 |
