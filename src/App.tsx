import React, { useState, useEffect } from "react";
import { 
  Database, 
  GitBranch, 
  Github, 
  Terminal as TerminalIcon, 
  CheckCircle2, 
  PlusCircle, 
  ArrowRight, 
  Calendar, 
  RefreshCw, 
  Play, 
  Copy, 
  Check, 
  FileCode, 
  Users, 
  Activity, 
  Server, 
  ShieldCheck,
  ChevronRight
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Types
interface Client {
  id: string;
  name: string;
  email: string;
  plan: "Gratuito" | "Standard" | "Premium" | "Enterprise";
  registrationDate: string; // YYYY-MM-DD
}

type GitStep = "UNTRACKED" | "STAGED" | "COMMITTED" | "PUSHED";

interface TerminalLine {
  text: string;
  type: "cmd" | "output" | "success" | "error" | "info";
  timestamp: string;
}

const SQL_CODE = `-- ==========================================
-- Native function to count daily new clients
-- ==========================================
CREATE OR REPLACE FUNCTION obter_total_novos_clientes_diarios(data_consulta DATE DEFAULT CURRENT_DATE)
RETURNS INTEGER AS $$
DECLARE
    total INTEGER;
BEGIN
    SELECT COUNT(*) INTO total
    FROM clientes
    WHERE data_cadastro::DATE = data_consulta;
    
    RETURN total;
END;
$$ LANGUAGE plpgsql;`;

export default function App() {
  // Client database state
  const [clients, setClients] = useState<Client[]>([
    { id: "C-001", name: "Arthur Pendragon", email: "arthur@camelot.com", plan: "Premium", registrationDate: "2026-06-08" },
    { id: "C-002", name: "Morgana le Fay", email: "morgana@avalon.com", plan: "Standard", registrationDate: "2026-06-08" },
    { id: "C-003", name: "Merlin Ambrosius", email: "merlin@stonehenge.com", plan: "Enterprise", registrationDate: "2026-06-07" },
    { id: "C-004", name: "Guinevere Drago", email: "guinevere@camelot.com", plan: "Standard", registrationDate: "2026-06-06" },
    { id: "C-005", name: "Lancelot Dulac", email: "lancelot@lake.com", plan: "Premium", registrationDate: "2026-06-08" },
    { id: "C-006", name: "Gawain Orkney", email: "gawain@roundtable.org", plan: "Gratuito", registrationDate: "2026-06-05" },
  ]);

  // Form states
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPlan, setNewPlan] = useState<Client["plan"]>("Standard");
  const [newDate, setNewDate] = useState("2026-06-08");

  // SQL Query simulator states
  const [queryDate, setQueryDate] = useState("2026-06-08");
  const [sqlResult, setSqlResult] = useState<number | null>(null);
  const [isExecutingQuery, setIsExecutingQuery] = useState(false);
  const [sqlQueryTerminal, setSqlQueryTerminal] = useState<string[]>([]);

  // Git Simulator states
  const [gitStatus, setGitStatus] = useState<GitStep>("UNTRACKED");
  const [terminalLines, setTerminalLines] = useState<TerminalLine[]>([]);
  const [copiedSql, setCopiedSql] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"database" | "git" | "sql-func">("database");

  // Log to mock terminal
  const addTerminalLine = (text: string, type: TerminalLine["type"] = "output") => {
    const time = new Date().toLocaleTimeString();
    setTerminalLines(prev => [...prev, { text, type, timestamp: time }]);
  };

  // Run initial terminal log
  useEffect(() => {
    const time = new Date().toLocaleTimeString();
    setTerminalLines([
      { text: "Terminal Git & PostgreSQL inicializado.", type: "info", timestamp: time },
      { text: "Diretório do projeto carregado em: /workspace/clientes-dash", type: "info", timestamp: time },
      { text: "Use os botões de fluxo Git para processar o arquivo 'funcao_total_clientes.sql'.", type: "info", timestamp: time },
      { text: "git status -s", type: "cmd", timestamp: time },
      { text: "?? funcao_total_clientes.sql  (Novo arquivo não rastreado)", type: "output", timestamp: time },
    ]);
  }, []);

  // Format date helper
  const formatDateDisplay = (dateStr: string) => {
    const [year, month, day] = dateStr.split("-");
    return `${day}/${month}/${year}`;
  };

  // Toast notifier helper
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Copy SQL helper
  const handleCopySql = () => {
    navigator.clipboard.writeText(SQL_CODE);
    setCopiedSql(true);
    triggerToast("Código SQL copiado para a área de transferência!");
    setTimeout(() => setCopiedSql(false), 2000);
  };

  // Client Register action
  const handleAddClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) {
      triggerToast("Por favor, preencha o nome e o e-mail.");
      return;
    }

    const newId = `C-0${clients.length + 1}`;
    const newClientObj: Client = {
      id: newId,
      name: newName,
      email: newEmail,
      plan: newPlan,
      registrationDate: newDate,
    };

    setClients(prev => [newClientObj, ...prev]);
    setNewName("");
    setNewEmail("");
    triggerToast(`Cliente ${newName} cadastrado com sucesso!`);
    
    // Add terminal log for DB entry
    const time = new Date().toLocaleTimeString();
    setSqlQueryTerminal(prev => [
      ...prev,
      `[${time}] DB INSERT: Novo cliente '${newName}' cadastrado com data ID: ${newId} em ${formatDateDisplay(newDate)}`
    ]);
  };

  // Simulate SQL Native function
  const handleRunSqlFunction = () => {
    setIsExecutingQuery(true);
    const time = new Date().toLocaleTimeString();
    
    setSqlQueryTerminal(prev => [
      ...prev,
      `[${time}] SELECT obter_total_novos_clientes_diarios('${queryDate}');`
    ]);

    setTimeout(() => {
      // Find count of matching records
      const count = clients.filter(c => c.registrationDate === queryDate).length;
      setSqlResult(count);
      setIsExecutingQuery(false);
      
      setSqlQueryTerminal(prev => [
        ...prev,
        `[${new Date().toLocaleTimeString()}] Retorno: ${count} cliente(s) para a data ${formatDateDisplay(queryDate)}.`
      ]);
    }, 700);
  };

  // Git flow execution triggers
  const executeGitAdd = () => {
    if (gitStatus !== "UNTRACKED") return;
    
    addTerminalLine("git add funcao_total_clientes.sql", "cmd");
    setGitStatus("STAGED");
    addTerminalLine("Arquivo 'funcao_total_clientes.sql' adicionado ao índice.", "success");
    addTerminalLine("Dica: Use 'git commit' para registrar as alterações na árvore local.", "info");
    triggerToast("git add executado com sucesso!");
  };

  const executeGitCommit = () => {
    if (gitStatus !== "STAGED") return;

    addTerminalLine('git commit -m "Feat: Criando funcao nativa para contagem diaria de novos clientes cadastrados"', "cmd");
    setGitStatus("COMMITTED");
    
    const randomHash = Math.random().toString(16).substring(2, 9);
    addTerminalLine(`[main ${randomHash}] Feat: Criando funcao nativa para contagem diaria de novos clientes cadastrados`, "success");
    addTerminalLine(" 1 file changed, 14 insertions(+)", "output");
    addTerminalLine(" create mode 100644 funcao_total_clientes.sql", "output");
    addTerminalLine("Dica: Use 'git push' para enviar a alteração ao repositório remoto.", "info");
    triggerToast("git commit executado com sucesso!");
  };

  const executeGitPush = () => {
    if (gitStatus !== "COMMITTED") return;

    addTerminalLine("git push origin main", "cmd");
    
    // Multi-phase push output simulation
    addTerminalLine("Acessando repositório remoto via SSH/HTTPS...", "info");
    setTimeout(() => {
      addTerminalLine("Enumerando objetos: 4, concluído.", "output");
      addTerminalLine("Contando objetos: 100% (4/4), concluído.", "output");
      addTerminalLine("Compactando objetos: 100% (3/3), concluído.", "output");
      addTerminalLine("Gravando objetos: 100% (3/3), 415 bytes | 415.00 KiB/s, concluído.", "output");
      addTerminalLine("Total 3 (delta 1), reutilizado 0 (delta 0)", "output");
      addTerminalLine("Para github.com:cleidelarrissasharra/registro-clientes-sql.git", "success");
      addTerminalLine("   b9ad27c..6da3f21  main -> main", "success");
      addTerminalLine("Branch 'main' configurada para rastrear 'origin/main'.", "success");
      
      setGitStatus("PUSHED");
      triggerToast("Código enviado para o GitHub com sucesso!");
    }, 1000);
  };

  const resetGitFlow = () => {
    setGitStatus("UNTRACKED");
    const time = new Date().toLocaleTimeString();
    setTerminalLines([
      { text: "Mock Git resetado para o estado inicial.", type: "info", timestamp: time },
      { text: "git status -s", type: "cmd", timestamp: time },
      { text: "?? funcao_total_clientes.sql  (Arquivo modificado fora da fila)", type: "output", timestamp: time },
    ]);
    triggerToast("Fluxo Git reiniciado!");
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white pb-12">
      {/* Toast Notification Container */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900 border border-indigo-500/50 hover:border-indigo-400 text-slate-100 px-5 py-3 rounded-lg shadow-2xl flex items-center gap-3 backdrop-blur-md"
          >
            <CheckCircle2 className="w-5 h-5 text-indigo-400 animate-pulse" />
            <span className="text-sm font-medium font-mono">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Header navigation */}
      <header className="border-b border-slate-800 bg-slate-900/60 backdrop-blur sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-indigo-600 to-indigo-500 p-2.5 rounded-xl shadow-lg ring-1 ring-slate-700">
              <Database className="w-6 h-6 text-slate-100" />
            </div>
            <div>
              <h1 className="text-lg md:text-xl font-bold text-slate-100 tracking-tight flex items-center gap-2">
                Painel Cadastro & Script SQL
              </h1>
              <p className="text-xs text-slate-400 font-mono">
                obter_total_novos_clientes_diarios() + Fluxo Git
              </p>
            </div>
          </div>

          {/* Quick Stats Banner */}
          <div className="flex flex-wrap items-center gap-4 bg-slate-950/80 rounded-xl px-4 py-2 border border-slate-800/80">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-400" />
              <span className="text-xs font-mono text-slate-300">
                Clientes DB: <strong className="text-indigo-400">{clients.length}</strong>
              </span>
            </div>
            <div className="h-4 w-[1px] bg-slate-800"></div>
            <div className="flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-mono text-slate-300">
                Fila Git:{" "}
                <strong className={`
                  ${gitStatus === "UNTRACKED" && "text-rose-400"}
                  ${gitStatus === "STAGED" && "text-amber-400"}
                  ${gitStatus === "COMMITTED" && "text-blue-400"}
                  ${gitStatus === "PUSHED" && "text-emerald-400"}
                `}>
                  {gitStatus}
                </strong>
              </span>
            </div>
            <div className="h-4 w-[1px] bg-slate-800"></div>
            <div className="flex items-center gap-2">
              <Server className="w-4 h-4 text-sky-400" />
              <span className="text-xs font-mono text-emerald-400 animate-pulse flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                PostgreSQL ON
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Workspace Frame */}
      <main className="max-w-7xl mx-auto px-4 mt-6">
        {/* Navigation Tabs for Mobile layout viewports */}
        <div className="flex border-b border-slate-800 mb-6 gap-2">
          {[
            { id: "database", label: "Clientes & PostgreSQL", icon: Database },
            { id: "git", label: "Fluxo Git & Push", icon: GitBranch },
            { id: "sql-func", label: "Script SQL Nativo", icon: FileCode },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2.5 text-xs md:text-sm font-medium border-b-2 transition-all cursor-pointer ${
                  active
                    ? "border-indigo-500 text-indigo-400 bg-indigo-500/5"
                    : "border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900"
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? "text-indigo-400" : "text-slate-400"}`} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Workspace Display Area */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* === TABS 1 & 3: DATABASE & SQL TAB == */}
          <section className={`col-span-1 lg:col-span-7 space-y-6 ${activeTab !== "database" && activeTab !== "sql-func" ? "hidden lg:block col-span-1 lg:col-span-7" : ""}`}>
            
            {/* Database Interactive query simulation */}
            {activeTab === "database" && (
              <>
                {/* 1. Add Custom Client Mock Form (INSERT simulado) */}
                <div id="add-client-card" className="bg-slate-900 rounded-xl border border-slate-800 p-5 shadow-lg">
                  <div className="flex items-center gap-2.5 pb-4 border-b border-slate-800 mb-4">
                    <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
                      <PlusCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-200 text-sm">Simular Cadastro de Cliente (INSERT)</h3>
                      <p className="text-xs text-slate-400 font-mono">Simule novos registros de clientes no banco</p>
                    </div>
                  </div>

                  <form onSubmit={handleAddClient} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1">Nome Completo</label>
                        <input
                          type="text"
                          required
                          value={newName}
                          onChange={(e) => setNewName(e.target.value)}
                          placeholder="Ex: Clara Silva"
                          className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-lg py-2 px-3 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-indigo-500/30"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1">Endereço de E-mail</label>
                        <input
                          type="email"
                          required
                          value={newEmail}
                          onChange={(e) => setNewEmail(e.target.value)}
                          placeholder="Ex: clara.silva@email.com"
                          className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-lg py-2 px-3 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-indigo-500/30"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1">Plano Assinado</label>
                        <select
                          value={newPlan}
                          onChange={(e) => setNewPlan(e.target.value as any)}
                          className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-lg py-2 px-3 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500/30"
                        >
                          <option value="Gratuito">Gratuito</option>
                          <option value="Standard">Standard</option>
                          <option value="Premium">Premium</option>
                          <option value="Enterprise">Enterprise</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1">Data de Cadastro</label>
                        <input
                          type="date"
                          value={newDate}
                          onChange={(e) => setNewDate(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-lg py-2 px-3 text-sm font-mono text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500/30"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end pt-2">
                      <button
                        type="submit"
                        className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-xs font-medium shadow-lg hover:shadow-indigo-500/20 active:translate-y-px transition-all cursor-pointer"
                      >
                        <PlusCircle className="w-4 h-4" />
                        Gravar no Banco (INSERT INTO clientes)
                      </button>
                    </div>
                  </form>
                </div>

                {/* 2. SQL Native Function Query runner (SELECT obter_total_novos_clientes_diarios) */}
                <div id="query-simulation-card" className="bg-gradient-to-br from-slate-900 to-slate-950 rounded-xl border border-slate-800 p-5 shadow-lg shadow-indigo-950/10">
                  <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
                    <div className="flex items-center gap-2.5">
                      <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
                        <Activity className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-200 text-sm">Executar Função SQL Nativa</h3>
                        <p className="text-xs text-slate-400 font-mono">Consulte o total diário chamando a função</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded">
                      PL/pgSQL Engine
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1.5">Escolha a Data para Contagem</label>
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                          <input
                            type="date"
                            value={queryDate}
                            onChange={(e) => setQueryDate(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-lg py-2 pl-9 pr-3 text-sm font-mono text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500/30"
                          />
                        </div>
                        <button
                          onClick={handleRunSqlFunction}
                          disabled={isExecutingQuery}
                          className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 shadow-md transition-all whitespace-nowrap cursor-pointer"
                        >
                          {isExecutingQuery ? (
                            <RefreshCw className="w-4 h-4 animate-spin" />
                          ) : (
                            <Play className="w-4 h-4 text-indigo-200" />
                          )}
                          Chamar Função
                        </button>
                      </div>
                    </div>

                    <div className="bg-slate-950 rounded-xl border border-slate-800 p-4 flex flex-col items-center justify-center min-h-[90px] relative overflow-hidden">
                      {isExecutingQuery ? (
                        <div className="flex flex-col items-center gap-1.5">
                          <RefreshCw className="w-5 h-5 text-indigo-400 animate-spin" />
                          <span className="text-[10px] font-mono text-slate-400 animate-pulse">Running query...</span>
                        </div>
                      ) : sqlResult !== null ? (
                        <motion.div 
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="text-center"
                        >
                          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block mb-0.5">Novo Registro Diário (Retornado)</span>
                          <span className="text-3xl font-extrabold text-emerald-400 font-mono tracking-tight">
                            {sqlResult}
                          </span>
                          <span className="text-xs text-slate-400 block font-mono mt-0.5">cliente(s) cadastrado(s)</span>
                        </motion.div>
                      ) : (
                        <div className="text-center text-slate-500 text-xs py-2 px-4">
                          Selecione uma data e clique em <span className="text-indigo-400">Chamar Função</span> acima para simular a resposta do banco PostgreSQL.
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Terminal query logs emulator */}
                  <div className="mt-4">
                    <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block mb-1">Histórico de Consultas SQL</span>
                    <div className="bg-slate-950 border border-slate-900 rounded-lg p-3 font-mono text-xs max-h-36 overflow-y-auto space-y-1.5 scrollbar-thin scrollbar-thumb-slate-800">
                      {sqlQueryTerminal.length === 0 ? (
                        <span className="text-slate-600 italic">Consolodado SQL ocioso. Execute uma instrução.</span>
                      ) : (
                        sqlQueryTerminal.map((line, idx) => (
                          <div key={idx} className="text-indigo-300 leading-relaxed break-all">
                            {line.startsWith("[") ? (
                              <>
                                <span className="text-slate-600">{line.slice(0, 11)}</span>
                                <span className={line.includes("INSERT") ? "text-amber-400" : line.includes("Retorno") ? "text-emerald-400" : "text-sky-300"}>
                                  {line.slice(11)}
                                </span>
                              </>
                            ) : (
                              line
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                {/* 3. Customer DB Table display */}
                <div id="clients-table-card" className="bg-slate-900 rounded-xl border border-slate-800 shadow-lg overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-800 bg-slate-900/40 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Users className="w-5 h-5 text-indigo-400" />
                      <h3 className="font-bold text-slate-200 text-sm">Visualização da Tabela: <code className="text-indigo-400 bg-indigo-500/5 px-1.5 py-0.5 rounded text-xs">clientes</code></h3>
                    </div>
                    <span className="text-xs text-slate-400 font-mono">
                      {clients.length} colunas carregadas
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-950 border-b border-slate-800 font-mono text-slate-500">
                          <th className="py-2.5 px-4 font-semibold">ID</th>
                          <th className="py-2.5 px-4 font-semibold">NOME</th>
                          <th className="py-2.5 px-4 font-semibold">EMAIL</th>
                          <th className="py-2.5 px-4 font-semibold">PLANO</th>
                          <th className="py-2.5 px-4 font-semibold">DATA CADASTRO</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 text-slate-300">
                        <AnimatePresence initial={false}>
                          {clients.map((client) => (
                            <motion.tr
                              key={client.id}
                              initial={{ opacity: 0, bg: "rgb(79, 70, 229, 0.1)" }}
                              animate={{ opacity: 1, bg: "transparent" }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.3 }}
                              className="hover:bg-slate-800/45 transition-colors font-mono text-xs"
                            >
                              <td className="py-3 px-4 font-semibold text-slate-400">{client.id}</td>
                              <td className="py-3 px-4 font-medium text-slate-200 font-sans">{client.name}</td>
                              <td className="py-3 px-4 text-indigo-300">{client.email}</td>
                              <td className="py-3 px-4">
                                <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wide
                                  ${client.plan === "Gratuito" ? "bg-slate-800 text-slate-400 border border-slate-700" : ""}
                                  ${client.plan === "Standard" ? "bg-blue-500/10 text-blue-400 border border-blue-500/20" : ""}
                                  ${client.plan === "Premium" ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20" : ""}
                                  ${client.plan === "Enterprise" ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" : ""}
                                `}>
                                  {client.plan}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-emerald-400">{formatDateDisplay(client.registrationDate)}</td>
                            </motion.tr>
                          ))}
                        </AnimatePresence>
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}

            {/* SQL Tab Display code block syntax view */}
            {activeTab === "sql-func" && (
              <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden shadow-xl animate-fadeIn">
                <div className="bg-slate-950/80 px-5 py-4 border-b border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileCode className="w-5 h-5 text-indigo-400" />
                    <div>
                      <h3 className="font-mono text-sm text-slate-200 font-bold">funcao_total_clientes.sql</h3>
                      <p className="text-[11px] text-slate-400">Native function structure parsed in PostgreSQL</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleCopySql}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-xs text-slate-300 font-medium border border-slate-800 hover:border-indigo-500 hover:text-indigo-400 cursor-pointer transition-all active:scale-95"
                    >
                      {copiedSql ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Copiado</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copiar Código</span>
                        </>
                      )}
                    </button>
                    <span className="hidden sm:inline-flex text-[10px] font-mono px-2 py-0.5 bg-indigo-500/10 text-indigo-300 border border-indigo-500/25 rounded">
                      UTF-8
                    </span>
                  </div>
                </div>

                <div className="p-4 bg-slate-950 overflow-x-auto font-mono text-xs border-b border-slate-800 text-indigo-100 max-h-[480px] scrollbar-thin">
                  <pre className="leading-relaxed">
                    <code>
                      {SQL_CODE.split("\n").map((line, idx) => (
                        <div key={idx} className="flex hover:bg-slate-900/60 py-0.5 px-1 rounded transition-colors">
                          <span className="text-slate-600 block text-right select-none w-7 pr-3 text-[11px]">{idx + 1}</span>
                          <span className="text-slate-200 flex-1 whitespace-pre">
                            {line.startsWith("--") ? (
                              <span className="text-slate-500 italic">{line}</span>
                            ) : line.includes("CREATE") || line.includes("RETURNS") || line.includes("DECLARE") || line.includes("BEGIN") || line.includes("END") || line.includes("LANGUAGE") ? (
                              <span className="text-indigo-400 font-semibold">{line}</span>
                            ) : line.includes("SELECT") || line.includes("FROM") || line.includes("WHERE") || line.includes("RETURN") ? (
                              <span className="text-pink-400 font-semibold">{line}</span>
                            ) : (
                              line
                            )}
                          </span>
                        </div>
                      ))}
                    </code>
                  </pre>
                </div>

                <div className="bg-slate-900 p-4">
                  <h4 className="text-xs font-semibold text-slate-300 mb-2 uppercase tracking-wider font-mono">Como funciona essa Native Function?</h4>
                  <ul className="space-y-2 text-xs text-slate-400">
                    <li className="flex gap-2">
                      <ChevronRight className="w-4 h-4 text-indigo-400 shrink-0" />
                      <span>Retorna tipo <code className="text-slate-200 bg-slate-950 px-1 py-0.5 rounded">INTEGER</code> contendo o count de linhas inseridas filtradas.</span>
                    </li>
                    <li className="flex gap-2">
                      <ChevronRight className="w-4 h-4 text-indigo-400 shrink-0" />
                      <span>A chave <code className="text-slate-200 bg-slate-950 px-1 py-0.5 rounded">CURRENT_DATE</code> é configurada por padrão caso nenhuma data seja informada na chamada.</span>
                    </li>
                    <li className="flex gap-2">
                      <ChevronRight className="w-4 h-4 text-indigo-400 shrink-0" />
                      <span>Faz conversão segura de <code className="text-slate-200 bg-slate-950 px-1 py-0.5 rounded">data_cadastro::DATE</code> para ignorar frações de tempo (horas, minutos) no filtro.</span>
                    </li>
                  </ul>
                </div>
              </div>
            )}
          </section>

          {/* === RIGHT SIDEBAR PANEL / COLUMN (GIT WORKFLOW VISUALIZER & TERMINAL) === */}
          <section className={`col-span-1 lg:col-span-5 space-y-6 ${activeTab !== "git" ? "hidden lg:block col-span-1 lg:col-span-5" : ""}`}>
            
            {/* Git Workflow Steps Controls */}
            <div className="bg-slate-900 rounded-xl border border-slate-800 p-5 shadow-lg">
              <div className="pb-3 border-b border-slate-800 mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <GitBranch className="w-5 h-5 text-emerald-400" />
                  <h3 className="font-bold text-slate-200 text-sm">Painel do Fluxo Git Instanciado</h3>
                </div>
                <button
                  onClick={resetGitFlow}
                  className="p-1 px-2 rounded bg-slate-800 hover:bg-slate-700/80 border border-slate-700 font-mono text-[10px] text-slate-300 flex items-center gap-1 cursor-pointer"
                  title="Reiniciar fluxo git"
                >
                  <RefreshCw className="w-3 h-3" />
                  Reiniciar
                </button>
              </div>

              {/* Progress status flow indicators */}
              <div className="relative mb-6 pl-4 border-l border-slate-800 space-y-6 text-xs onwards">
                
                {/* 1. Working directory (Untracked state) */}
                <div className="relative">
                  {/* Indicator dot */}
                  <div className={`absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full border-2 
                    ${gitStatus === "UNTRACKED" ? "bg-rose-500 border-rose-300 ring-4 ring-rose-950" : "bg-slate-800 border-slate-700"}
                  `}></div>
                  <div className="ml-1.5">
                    <span className="font-bold text-slate-300 block">Etapa 1: Preparar alterações (Working Directory)</span>
                    <p className="text-slate-400 text-[11px] mb-2.5">O arquivo <code className="text-rose-400 bg-rose-500/5 px-1 py-0.5 rounded font-mono">funcao_total_clientes.sql</code> está modificado localmente e não indexado.</p>
                    <button
                      onClick={executeGitAdd}
                      disabled={gitStatus !== "UNTRACKED"}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold select-none cursor-pointer transition-all
                        ${gitStatus === "UNTRACKED"
                          ? "bg-rose-600/90 text-white hover:bg-rose-500 shadow-md shadow-rose-950/20 active:translate-y-px"
                          : "bg-slate-950 text-slate-600 border border-slate-800 cursor-not-allowed"
                        }
                      `}
                    >
                      git add funcao_total_clientes.sql
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* 2. Staged changes */}
                <div className="relative">
                  {/* Indicator dot */}
                  <div className={`absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full border-2 
                    ${gitStatus === "STAGED" ? "bg-amber-500 border-amber-300 ring-4 ring-amber-950" : gitStatus === "COMMITTED" || gitStatus === "PUSHED" ? "bg-emerald-500 border-emerald-300" : "bg-slate-800 border-slate-600"}
                  `}></div>
                  <div className="ml-1.5">
                    <span className="font-bold text-slate-300 block">Etapa 2: Registrar no repositório local (Stage / Commit)</span>
                    <p className="text-slate-400 text-[11px] mb-2.5">Componha um log profissional de acompanhamento para registrar a função no HEAD atual da branch.</p>
                    <button
                      onClick={executeGitCommit}
                      disabled={gitStatus !== "STAGED"}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold select-none cursor-pointer transition-all
                        ${gitStatus === "STAGED"
                          ? "bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-md shadow-amber-950/20 active:translate-y-px"
                          : "bg-slate-950 text-slate-600 border border-slate-800 cursor-not-allowed"
                        }
                      `}
                    >
                      git commit -m "Feat: Criando..."
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* 3. Github Destination push */}
                <div className="relative">
                  {/* Indicator dot */}
                  <div className={`absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full border-2 
                    ${gitStatus === "COMMITTED" ? "bg-blue-500 border-blue-300 ring-4 ring-indigo-950" : gitStatus === "PUSHED" ? "bg-emerald-500 border-emerald-300 ring-4 ring-emerald-950" : "bg-slate-800 border-slate-700"}
                  `}></div>
                  <div className="ml-1.5">
                    <span className="font-bold text-slate-300 block font-sans">Etapa 3: Upload Remoto (Git Push)</span>
                    <p className="text-slate-400 text-[11px] mb-2.5">Publique o arquivo SQL compilado e a revisão no repositório de produção hospedado no GitHub.</p>
                    <button
                      onClick={executeGitPush}
                      disabled={gitStatus !== "COMMITTED"}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold select-none cursor-pointer transition-all
                        ${gitStatus === "COMMITTED"
                          ? "bg-indigo-600 text-white hover:bg-indigo-500 shadow-md shadow-indigo-950/20 active:translate-y-px"
                          : gitStatus === "PUSHED"
                            ? "bg-emerald-900/40 text-emerald-300 border border-emerald-700/50 cursor-pointer"
                            : "bg-slate-950 text-slate-600 border border-slate-800 cursor-not-allowed"
                        }
                      `}
                    >
                      {gitStatus === "PUSHED" ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          Enviado (Push Completo!)
                        </>
                      ) : (
                        <>
                          git push origin main
                          <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                </div>

              </div>

              {/* Graphical State Visualizer box (Git Index representation) */}
              <div className="mt-4 bg-slate-950 rounded-xl border border-slate-800 p-4 relative overflow-hidden">
                <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500 block mb-3">
                  Rastreamento do Arquivo: <code className="text-slate-300 font-bold font-mono">funcao_total_clientes.sql</code>
                </span>

                <div className="grid grid-cols-4 gap-2 font-mono text-[9px] relative">
                  {[
                    { id: "UNTRACKED", label: "Working Dir", color: "text-rose-400 bg-rose-500/5 border-rose-500/25" },
                    { id: "STAGED", label: "Stage Index", color: "text-amber-400 bg-amber-500/5 border-amber-500/25" },
                    { id: "COMMITTED", label: "Local Commit", color: "text-blue-400 bg-blue-500/5 border-blue-500/25" },
                    { id: "PUSHED", label: "Remote GitHub", color: "text-emerald-400 bg-emerald-500/5 border-emerald-500/25" }
                  ].map((block) => {
                    const isSelected = gitStatus === block.id;
                    return (
                      <div
                        key={block.id}
                        className={`py-3 px-1 rounded-lg border text-center flex flex-col justify-between items-center transition-all ${
                          isSelected 
                            ? `${block.color} font-bold ring-2 ring-indigo-500/20 scale-102` 
                            : "bg-slate-950 text-slate-600 border-slate-900 opacity-40"
                        }`}
                      >
                        <span className="truncate w-full font-semibold">{block.label}</span>
                        
                        {/* Interactive pulsing dot */}
                        <div className="mt-2.5 h-1.5 w-1.5 relative flex items-center justify-center">
                          {isSelected && (
                            <span className={`animate-ping absolute inline-flex h-3 w-3 rounded-full opacity-65 ${
                              gitStatus === "UNTRACKED" ? "bg-rose-500" : gitStatus === "STAGED" ? "bg-amber-500" : gitStatus === "COMMITTED" ? "bg-blue-500" : "bg-emerald-500"
                            }`}></span>
                          )}
                          <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${
                            gitStatus === block.id 
                              ? gitStatus === "UNTRACKED" ? "bg-rose-400" : gitStatus === "STAGED" ? "bg-amber-400" : gitStatus === "COMMITTED" ? "bg-blue-400" : "bg-emerald-400"
                              : "bg-slate-800"
                          }`}></span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Connecting lines arrows indicator */}
                <div className="mt-3 flex items-center justify-between px-6">
                  <div className={`h-[1px] flex-1 bg-gradient-to-r ${gitStatus !== "UNTRACKED" ? "from-emerald-500 to-amber-500" : "from-slate-800 to-slate-800"}`}></div>
                  <div className={`h-[1px] flex-1 bg-gradient-to-r ${gitStatus === "COMMITTED" || gitStatus === "PUSHED" ? "from-amber-500 to-blue-500" : "from-slate-800 to-slate-800"}`}></div>
                  <div className={`h-[1px] flex-1 bg-gradient-to-r ${gitStatus === "PUSHED" ? "from-blue-500 to-emerald-500" : "from-slate-800 to-slate-800"}`}></div>
                </div>

                {/* Simulated file state message */}
                <div className="mt-4 flex items-center justify-between text-[11px] bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5">
                  <div className="flex items-center gap-1.5 font-mono">
                    <FileCode className="w-3.5 h-3.5 text-indigo-400" />
                    <span className="text-slate-300 font-semibold font-mono">funcao_total_clientes.sql</span>
                  </div>
                  <span className={`font-mono text-[9px] px-1.5 py-0.2 rounded font-bold
                    ${gitStatus === "UNTRACKED" && "bg-rose-500/10 text-rose-400"}
                    ${gitStatus === "STAGED" && "bg-amber-500/10 text-amber-400"}
                    ${gitStatus === "COMMITTED" && "bg-blue-500/10 text-blue-400"}
                    ${gitStatus === "PUSHED" && "bg-emerald-500/10 text-emerald-400"}
                  `}>
                    {gitStatus === "UNTRACKED" && "index-out (untracked)"}
                    {gitStatus === "STAGED" && "staged (ready)"}
                    {gitStatus === "COMMITTED" && "committed (HEAD)"}
                    {gitStatus === "PUSHED" && "remote (github)"}
                  </span>
                </div>
              </div>
            </div>

            {/* Simulated Interactive Shell Terminal Console */}
            <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden shadow-xl">
              <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TerminalIcon className="w-4 h-4 text-emerald-400" />
                  <span className="font-mono text-xs text-slate-300 font-bold">Terminal de Linha de Comando Git</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500/40"></span>
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500/40"></span>
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/40"></span>
                </div>
              </div>

              {/* Terminal Logs stream area */}
              <div className="p-4 bg-slate-950 font-mono text-[11px] leading-relaxed text-slate-100 min-h-[300px] max-h-[360px] overflow-y-auto space-y-2 select-all scrollbar-thin">
                {terminalLines.map((line, idx) => (
                  <div key={idx} className="leading-5">
                    {/* Time indicator alongside block type */}
                    <span className="text-slate-600 block sm:inline-block text-[9px] mr-2 select-none">
                      [{line.timestamp}]
                    </span>

                    {line.type === "cmd" ? (
                      <span className="text-emerald-400 font-bold block sm:inline">
                        $ {line.text}
                      </span>
                    ) : line.type === "success" ? (
                      <span className="text-emerald-300 font-semibold block sm:inline">
                        {line.text}
                      </span>
                    ) : line.type === "error" ? (
                      <span className="text-rose-400 font-bold block sm:inline">
                        Erro: {line.text}
                      </span>
                    ) : line.type === "info" ? (
                      <span className="text-slate-400 italic block sm:inline">
                        ℹ {line.text}
                      </span>
                    ) : (
                      <span className="text-slate-300 block sm:inline">
                        {line.text}
                      </span>
                    )}
                  </div>
                ))}
                
                {/* Simulated active typing cursor line */}
                <div className="flex items-center pt-2 select-none">
                  <span className="text-emerald-500 font-bold mr-1.5">$</span>
                  <span className="text-slate-300 font-semibold font-mono">
                    {gitStatus === "UNTRACKED" && "git add funcao_total_clientes.sql"}
                    {gitStatus === "STAGED" && "git commit -m \"Feat: Criando funcao nativa...\""}
                    {gitStatus === "COMMITTED" && "git push origin main"}
                    {gitStatus === "PUSHED" && "# fluxo concluído! Pronto para novas revisões."}
                  </span>
                  <span className="w-1.5 h-3.5 bg-slate-100/80 animate-pulse ml-1 shrink-0"></span>
                </div>
              </div>

              {/* Remote repository details */}
              <div className="bg-slate-900 border-t border-slate-800 p-3 flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Github className="w-4 h-4 text-slate-300" />
                  GitHub: <code className="text-indigo-400 bg-slate-950 px-1 py-0.5 rounded text-[10px]">cleidelarrissasharra/registro-clientes-sql</code>
                </span>
                <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.2 rounded border border-emerald-500/10 uppercase tracking-wider font-mono">
                  Branch main
                </span>
              </div>
            </div>

          </section>

        </div>
      </main>

      {/* Footer system details */}
      <footer className="max-w-7xl mx-auto px-4 mt-12 pt-8 border-t border-slate-900 text-center">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-500 text-xs font-mono">
          <p>© 2026 Registro de Clientes e Fluxo Git. Licenciado sob licença Apache-2.0.</p>
          <div className="flex gap-4 items-center">
            <span className="flex items-center gap-1 text-slate-600">
              <ShieldCheck className="w-3.5 h-3.5" />
              Ambiente de Desenvolvimento Seguro
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
