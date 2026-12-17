CREATE TABLE project(id INTEGER PRIMARY KEY CHECK(id=1),name TEXT NOT NULL,rev INTEGER NOT NULL);
CREATE TABLE areas(name TEXT PRIMARY KEY CHECK(length(trim(name))>0)) STRICT;
CREATE TABLE menus(id INTEGER PRIMARY KEY,name TEXT NOT NULL,area TEXT NOT NULL REFERENCES areas);
CREATE TABLE tickets(
 id INTEGER PRIMARY KEY, title TEXT NOT NULL CHECK(length(trim(title))>0),
 area TEXT NOT NULL REFERENCES areas, note TEXT NOT NULL,priority INTEGER NOT NULL,
 status TEXT NOT NULL CHECK(status IN ('queued','running','blocked','merging','done','canceled')),
 canceledOn TEXT, CHECK(status='canceled' OR canceledOn IS NULL)
);
CREATE TABLE tasks(
 id INTEGER PRIMARY KEY REFERENCES tickets ON DELETE CASCADE,
 auto INTEGER NOT NULL CHECK(auto IN(0,1)), agent TEXT, brief TEXT,
 arch TEXT CHECK(arch IN ('pending','approved')),archNote TEXT,mergeCondition TEXT,
 blockedOn TEXT,result TEXT
);
CREATE TABLE decisions(
 id INTEGER PRIMARY KEY REFERENCES tickets ON DELETE CASCADE,
 day TEXT, quote TEXT, compressed INTEGER NOT NULL CHECK(compressed IN(0,1))
);
CREATE TRIGGER task_kind BEFORE INSERT ON tasks WHEN EXISTS(SELECT 1 FROM decisions WHERE id=NEW.id)
 BEGIN SELECT RAISE(ABORT,'decision cannot be a task'); END;
CREATE TRIGGER decision_kind BEFORE INSERT ON decisions WHEN EXISTS(SELECT 1 FROM tasks WHERE id=NEW.id)
 OR (SELECT status FROM tickets WHERE id=NEW.id) NOT IN ('queued','done','canceled')
 BEGIN SELECT RAISE(ABORT,'invalid decision'); END;
CREATE TRIGGER decision_state BEFORE UPDATE OF status ON tickets WHEN EXISTS(SELECT 1 FROM decisions WHERE id=NEW.id)
 AND NEW.status NOT IN ('queued','done','canceled') BEGIN SELECT RAISE(ABORT,'invalid decision state'); END;
CREATE TABLE dependencies(ticket INTEGER REFERENCES tickets, dependency INTEGER REFERENCES tickets,PRIMARY KEY(ticket,dependency),CHECK(ticket<>dependency));
CREATE INDEX dependents ON dependencies(dependency);
CREATE TABLE write_paths(ticket INTEGER REFERENCES tasks,path TEXT NOT NULL,PRIMARY KEY(ticket,path));
CREATE TABLE scopes(name TEXT PRIMARY KEY) STRICT;
CREATE TABLE decision_scopes(ticket INTEGER REFERENCES decisions,scope TEXT REFERENCES scopes,PRIMARY KEY(ticket,scope));
CREATE TABLE decision_refs(ticket INTEGER REFERENCES tasks,decision INTEGER REFERENCES decisions,PRIMARY KEY(ticket,decision));
CREATE TABLE replacements(ticket INTEGER REFERENCES decisions,previous INTEGER REFERENCES decisions,PRIMARY KEY(ticket,previous),CHECK(ticket<>previous));
CREATE TABLE runs(
 id INTEGER PRIMARY KEY,ticket INTEGER NOT NULL REFERENCES tasks,startedAt INTEGER NOT NULL,
 queuedAt INTEGER,mergedAt INTEGER,worktree TEXT,localBranch TEXT,head TEXT,mergeCommit TEXT,
 error TEXT,mergeWait TEXT, gateOrder INTEGER,UNIQUE(ticket,startedAt),
 CHECK(mergeCommit IS NULL OR mergedAt IS NOT NULL)
);
CREATE TABLE run_events(run INTEGER REFERENCES runs,seq INTEGER,time INTEGER NOT NULL,text TEXT NOT NULL,PRIMARY KEY(run,seq));
CREATE TABLE gates(
 run INTEGER PRIMARY KEY REFERENCES runs,state TEXT NOT NULL CHECK(state IN ('gate','gated','merge')),
 slot INTEGER UNIQUE, start INTEGER,finished INTEGER,step TEXT,tree TEXT NOT NULL,key TEXT NOT NULL,
 mergeAt INTEGER, "commit" TEXT,
 CHECK((state='gate' AND slot IS NOT NULL AND slot>0 AND step IS NOT NULL AND start IS NOT NULL)
 OR (state IN ('gated','merge') AND slot IS NULL)),
 CHECK(state!='merge' OR ("commit" IS NOT NULL AND mergeAt IS NOT NULL))
);
CREATE TABLE gate_parents(run INTEGER REFERENCES gates ON DELETE CASCADE,parent INTEGER REFERENCES tasks,PRIMARY KEY(run,parent));
CREATE TABLE service_settings(role TEXT PRIMARY KEY CHECK(role IN('dispatchd','merged')),paused INTEGER NOT NULL CHECK(paused IN(0,1)),workerLimit INTEGER CHECK(workerLimit IS NULL OR (role='dispatchd' AND workerLimit>0)));
CREATE TABLE service_status(role TEXT PRIMARY KEY REFERENCES service_settings,pid INTEGER,at INTEGER,lastRun INTEGER,stopped INTEGER,autoMerge INTEGER,base TEXT,slots INTEGER,error TEXT,unavailable TEXT,max INTEGER);
PRAGMA user_version=1;
