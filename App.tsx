
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Search, Bell, ChevronLeft, ChevronRight, Plus, ShieldAlert, CheckCircle2, ArrowRight, Sparkles, Filter } from 'lucide-react';
import { KanbanCard, COLUMNS, Status, EQUIPMENTS, PROCESS_STATUSES, AppView, CleaningRecord, User } from './types';
import Card from './components/Card';
import CardModal from './components/CardModal';
import Sidebar from './components/Sidebar';
import CleaningSection from './components/CleaningSection';
import ProfileModal from './components/ProfileModal';
import AuthScreen from './components/AuthScreen';

interface Notification {
  id: string;
  message: string;
  time: number;
  type: 'info' | 'warning' | 'success';
}

const STORAGE_KEY = 'iff-weekly-schedule-cards';
const USER_KEY = 'iff-current-user';
const RECORDS_KEY = 'iff-cleaning-records';

const getMonday = (d: Date) => {
  const date = new Date(d);
  const day = date.getDay();
  const diff = date.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(date.setDate(diff));
  monday.setHours(0, 0, 0, 0);
  return monday;
};

const getWeekNumber = (d: Date) => {
  const date = new Date(d.getTime());
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + 3 - (date.getDay() + 6) % 7);
  const week1 = new Date(date.getFullYear(), 0, 4);
  return 1 + Math.round(((date.getTime() - week1.getTime()) / 86400000 - 3 + (week1.getDay() + 6) % 7) / 7);
};

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<AppView>('kanban');
  const [cards, setCards] = useState<KanbanCard[]>([]);
  const [cleaningRecords, setCleaningRecords] = useState<CleaningRecord[]>([]);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<KanbanCard | undefined>(undefined);
  const [selectedDayForNew, setSelectedDayForNew] = useState<Status | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEquipment, setSelectedEquipment] = useState<string | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [currentWeekStart, setCurrentWeekStart] = useState<Date>(getMonday(new Date()));
  const [suggestedRecord, setSuggestedRecord] = useState<CleaningRecord | null>(null);

  const isInitialMount = useRef(true);

  // Carregamento Inicial
  useEffect(() => {
    const savedCards = localStorage.getItem(STORAGE_KEY);
    if (savedCards) {
      try { setCards(JSON.parse(savedCards)); } catch (e) { console.error("Error parsing cards:", e); }
    }

    const savedUser = localStorage.getItem(USER_KEY);
    if (savedUser) {
      try { setCurrentUser(JSON.parse(savedUser)); } catch (e) { console.error("Error parsing user:", e); }
    }

    const savedRecords = localStorage.getItem(RECORDS_KEY);
    if (savedRecords) {
      try { setCleaningRecords(JSON.parse(savedRecords)); } catch (e) { console.error("Error parsing cleaning records:", e); }
    }
  }, []);

  // Persistência de Cards
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
  }, [cards]);

  useEffect(() => {
    localStorage.setItem(RECORDS_KEY, JSON.stringify(cleaningRecords));
  }, [cleaningRecords]);

  const addNotification = (message: string, type: 'info' | 'warning' | 'success' = 'info') => {
    const newNotif = { id: Math.random().toString(36).substring(2, 9), message, time: Date.now(), type };
    setNotifications(prev => [newNotif, ...prev].slice(0, 10));
  };

  const handleLogin = (user: User) => {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    setCurrentUser(user);
    addNotification(`Bem-vindo, ${user.name}!`, 'success');
  };

  const handleLogout = () => {
    localStorage.removeItem(USER_KEY);
    setIsModalOpen(false);
    setIsProfileOpen(false);
    setEditingCard(undefined);
    setCurrentUser(null);
  };

  const handleUpdateUser = (updatedUser: User) => {
    localStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
    setCurrentUser(updatedUser);
    addNotification('Dados do perfil atualizados.', 'success');
  };

  const handleOpenNewModal = (day?: Status) => {
    if (currentUser?.role !== 'programador') return;
    setEditingCard(undefined);
    setSelectedDayForNew(day);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (card: KanbanCard) => {
    setEditingCard(card);
    setIsModalOpen(true);
  };

  const handleSaveCard = (cardData: any) => {
    setCards(prev => {
      let newCards;
      if (cardData.id) {
        newCards = prev.map(c => c.id === cardData.id ? { ...c, ...cardData } : c);
        addNotification(`Card atualizado.`, 'info');
      } else {
        const newCard = {
          ...cardData,
          id: Math.random().toString(36).substring(2, 11),
          createdAt: Date.now(),
          scheduledWeek: currentWeekStart.getTime(),
          isFinished: false
        };
        newCards = [...prev, newCard];
        addNotification(`Novo card adicionado.`, 'success');
      }
      return newCards;
    });
    setIsModalOpen(false);
    setEditingCard(undefined);
  };

  const handleDeleteCard = (id: string) => {
    if (currentUser?.role !== 'programador') {
      addNotification("Acesso negado: Apenas programadores podem excluir registros.", "warning");
      return;
    }
    setIsModalOpen(false);
    setEditingCard(undefined);
    setCards(prevCards => prevCards.filter(card => card.id !== id));
    addNotification(`Programação excluída com sucesso.`, 'warning');
  };

  const handleMoveCard = (id: string, newStatus: Status) => {
    if (currentUser?.role !== 'programador') return;
    setCards(prev => prev.map(c => c.id === id ? { ...c, status: newStatus } : c));
    addNotification(`Card movido para ${newStatus}.`, 'info');
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, newStatus: Status) => {
    e.preventDefault();
    const cardId = e.dataTransfer.getData('cardId');
    if (cardId) {
      handleMoveCard(cardId, newStatus);
    }
  };

  const checkSequence = (record: CleaningRecord) => {
    const daySequence = cleaningRecords.filter(r => 
      r.equipment === record.equipment && r.date === record.date
    );
    const currentIndex = daySequence.findIndex(r => r.id === record.id);
    if (currentIndex !== -1 && currentIndex < daySequence.length - 1) {
      setSuggestedRecord(daySequence[currentIndex + 1]);
    } else {
      setSuggestedRecord(null);
    }
  };

  const handleAddFromCleaning = (record: CleaningRecord) => {
    if (currentUser?.role !== 'programador') return;
    
    const newCard: KanbanCard = {
      id: Math.random().toString(36).substring(2, 11),
      title: record.productName,
      description: `Importado de registros de limpeza. IPC: ${record.ipc}`,
      priority: 'Média',
      category: 'Aromas',
      status: 'segunda',
      processStatus: 'po_criada',
      equipment: record.equipment,
      createdAt: Date.now(),
      scheduledWeek: currentWeekStart.getTime(),
      isFinished: false,
      ipc: record.ipc,
      numCartao: '',
      volEmbalagem: '',
      peso: '',
      tipoEmbalagem: 'PBG',
      certificacao: 'N Kosher',
      temGordura: false,
      isPepsico: false,
      tipoEtiqueta: 'Pequena',
      allergens: [],
      processTime: '',
      cleaningTime: ''
    };
    
    setCards(prev => [...prev, newCard]);
    addNotification(`IPC ${record.ipc} adicionado à programação.`, 'success');
    checkSequence(record);
  };

  const handleAcceptSuggestion = () => {
    if (suggestedRecord) {
      const recordToAdd = suggestedRecord;
      setSuggestedRecord(null);
      handleAddFromCleaning(recordToAdd);
    }
  };

  const handleDuplicateCard = (card: KanbanCard) => {
    if (currentUser?.role !== 'programador') return;
    const duplicatedCard = {
      ...card,
      id: Math.random().toString(36).substring(2, 11),
      title: `${card.title} (Cópia)`,
      createdAt: Date.now(),
      isFinished: false 
    };
    setCards(prev => [...prev, duplicatedCard]);
    addNotification(`Card duplicado.`, 'success');
  };

  const handleToggleFinished = (id: string) => {
    setCards(prev => prev.map(c => c.id === id ? { ...c, isFinished: !c.isFinished } : c));
  };

  const navigateWeek = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentWeekStart);
    newDate.setDate(newDate.getDate() + (direction === 'next' ? 7 : -7));
    setCurrentWeekStart(newDate);
  };

  const weekInfo = useMemo(() => {
    const end = new Date(currentWeekStart);
    end.setDate(end.getDate() + 6);
    const month = currentWeekStart.toLocaleDateString('pt-BR', { month: 'long' });
    const formattedStart = currentWeekStart.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
    const formattedEnd = end.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const weekNum = getWeekNumber(currentWeekStart);
    return {
      display: `${month.toUpperCase()} | ${formattedStart} - ${formattedEnd} (SEMANA ${weekNum})`,
    };
  }, [currentWeekStart]);

  const filteredCards = cards.filter(c => {
    const matchesWeek = c.scheduledWeek === currentWeekStart.getTime();
    const query = searchQuery.toLowerCase();
    const matchesSearch = c.title.toLowerCase().includes(query) ||
      c.ipc.toLowerCase().includes(query) ||
      c.numCartao.toLowerCase().includes(query);
    const matchesEquipment = !selectedEquipment || c.equipment === selectedEquipment;
    return matchesWeek && matchesSearch && matchesEquipment;
  });

  if (!currentUser) {
    return <AuthScreen onLogin={handleLogin} />;
  }

  const renderKanbanView = () => (
    <div className="flex flex-col flex-1 overflow-hidden">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex flex-col xl:flex-row xl:items-center justify-between gap-3 sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="flex flex-col">
            <h1 className="font-black text-xl text-slate-800 leading-none uppercase tracking-tighter">PROGRAMAÇÃO</h1>
            <p className="text-xs text-slate-400 font-bold mt-1 uppercase tracking-widest flex items-center gap-2">
              CORREDOR DE PÓS 
              <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${currentUser.role === 'programador' ? 'bg-[#0077c8] text-white' : 'bg-emerald-100 text-emerald-800'}`}>
                {currentUser.role}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-1 xl:max-w-md">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text" 
              placeholder="Pesquisar Produto, IPC ou Cartão..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0077c8]/20 focus:border-[#0077c8] transition-all text-sm font-medium"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center bg-slate-50 border border-slate-200 rounded-lg p-0.5 shadow-sm">
            <button onClick={() => navigateWeek('prev')} className="p-1 hover:bg-white hover:text-[#0077c8] rounded transition-all text-slate-400"><ChevronLeft size={16} /></button>
            <div className="px-3 border-x border-slate-200 min-w-[200px] flex items-center justify-center">
              <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight whitespace-nowrap">{weekInfo.display}</span>
            </div>
            <button onClick={() => navigateWeek('next')} className="p-1 hover:bg-white hover:text-[#0077c8] rounded transition-all text-slate-400"><ChevronRight size={16} /></button>
          </div>

          <div className="relative ml-1">
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className={`p-2.5 rounded-lg border transition-all ${showNotifications ? 'bg-[#0077c8] text-white border-[#0077c8]' : 'bg-white text-slate-400 border-slate-200 hover:border-[#0077c8] hover:text-[#0077c8]'}`}
              title="Notificações do Sistema"
            >
              <Bell size={18} />
              {notifications.length > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-3 w-80 bg-white rounded-2xl shadow-2xl border border-slate-100 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2">
                <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                   <h4 className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Central de Alertas</h4>
                   <button onClick={() => setNotifications([])} className="text-[9px] font-bold text-[#0077c8] hover:underline">Limpar Tudo</button>
                </div>
                <div className="max-h-64 overflow-y-auto custom-scrollbar">
                  {notifications.length === 0 ? (
                    <div className="p-8 text-center text-slate-400 text-[10px] font-medium uppercase tracking-widest">Sem novas mensagens</div>
                  ) : (
                    notifications.map(n => (
                      <div key={n.id} className="p-3 border-b border-slate-50 flex items-start gap-3 hover:bg-slate-50/50 transition-colors">
                        <div className={`mt-1 shrink-0 w-2 h-2 rounded-full ${n.type === 'success' ? 'bg-emerald-500' : n.type === 'warning' ? 'bg-amber-500' : 'bg-blue-500'}`}></div>
                        <div className="flex-1">
                          <p className="text-[11px] font-bold text-slate-700 leading-tight">{n.message}</p>
                          <span className="text-[9px] text-slate-400 mt-1 block">Recente</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="sticky top-0 z-30 shrink-0 bg-white border-b border-slate-200 shadow-sm">
        <div className="px-6 py-2.5 flex gap-2 overflow-x-auto items-center no-scrollbar">
          <span className="text-[9px] font-black text-slate-400 uppercase mr-2 tracking-widest shrink-0 flex items-center gap-1.5">
            <Filter size={10} /> EQUIPAMENTOS:
          </span>
          {EQUIPMENTS.map(eq => (
            <button
              key={eq}
              onClick={() => setSelectedEquipment(selectedEquipment === eq ? null : eq)}
              className={`px-3 py-1.5 rounded-full border text-[9px] font-black uppercase transition-all whitespace-nowrap ${
                selectedEquipment === eq ? 'bg-[#0077c8] border-[#0077c8] text-white shadow-md' : 'bg-white border-slate-200 text-slate-500 hover:border-[#0077c8]'
              }`}
            >
              {eq}
            </button>
          ))}
        </div>

        <div className="px-6 pb-3 pt-1 flex gap-2 overflow-x-auto items-center no-scrollbar">
          {PROCESS_STATUSES.map(ps => (
            <div 
              key={ps.id} 
              className={`px-2.5 py-1 rounded-lg border text-[8px] font-black uppercase whitespace-nowrap shadow-sm flex items-center gap-1.5 ${ps.color} ${ps.border} ${ps.text}`}
              title={ps.label}
            >
              <span className={`w-1.5 h-1.5 rounded-full border border-black/5 ${ps.color}`}></span>
              {ps.label}
            </div>
          ))}
        </div>
      </div>

      <main className="flex-1 overflow-auto relative p-6 bg-slate-50/30 custom-scrollbar">
        <div className="flex gap-4 min-w-max">
          {COLUMNS.map((column, index) => {
            const columnDate = new Date(currentWeekStart);
            columnDate.setDate(columnDate.getDate() + index);
            const isToday = new Date().toDateString() === columnDate.toDateString();

            return (
              <div 
                key={column.id} 
                className="w-[280px] flex flex-col shrink-0"
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, column.id)}
              >
                <div className="flex items-center justify-between mb-3 px-1">
                  <h3 className={`font-black uppercase text-[10px] tracking-widest ${isToday ? 'text-[#0077c8]' : 'text-slate-500'}`}>
                    {column.title} <span className={`ml-1 px-2 py-0.5 rounded ${isToday ? 'bg-[#0077c8] text-white shadow-sm' : 'bg-slate-200 text-slate-600 opacity-60'}`}>{columnDate.getDate()}</span>
                  </h3>
                </div>

                {currentUser.role === 'programador' && (
                  <button 
                    onClick={() => handleOpenNewModal(column.id)}
                    className="mx-1 mb-4 py-2.5 bg-[#0077c8] text-white rounded-lg text-xs font-black uppercase tracking-widest hover:bg-[#005fa0] transition-all flex items-center justify-center gap-2 shadow-md shrink-0"
                  >
                    <Plus size={16} /> ADICIONAR CARD
                  </button>
                )}

                <div className="flex-1 rounded-xl p-1.5 border-2 border-transparent transition-colors hover:bg-slate-200/50">
                  <div className="space-y-3 min-h-[400px]">
                    {filteredCards
                      .filter(c => c.status === column.id)
                      .map(card => (
                        <Card 
                          key={card.id} 
                          card={card} 
                          userRole={currentUser.role}
                          onMove={handleMoveCard}
                          onDelete={handleDeleteCard}
                          onDuplicate={handleDuplicateCard}
                          onToggleFinished={handleToggleFinished}
                          onClick={handleOpenEditModal}
                        />
                      ))
                    }
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );

  return (
    <div className="h-screen flex bg-white font-['Inter'] overflow-hidden">
      <Sidebar 
        currentView={currentView} 
        onViewChange={setCurrentView} 
        onProfileClick={() => setIsProfileOpen(true)}
        onLogout={handleLogout}
      />
      
      <div className="flex-1 flex flex-col ml-[72px] relative h-full overflow-hidden">
        <div className="flex-1 flex flex-col overflow-hidden h-full">
           {currentView === 'kanban' 
             ? renderKanbanView() 
             : <CleaningSection 
                 records={cleaningRecords} 
                 setRecords={setCleaningRecords}
                 onImportToKanban={currentUser.role === 'programador' ? handleAddFromCleaning : undefined} 
               />
           }
        </div>

        <footer className="bg-white border-t border-slate-200 px-6 py-2 flex justify-between text-[8px] text-slate-400 font-bold uppercase tracking-widest z-40 shrink-0">
          <div className="flex items-center gap-4">
            <span className="text-[#0077c8] font-black">IFF INTERNATIONAL</span>
            <span className="opacity-40">|</span>
            <span className="flex items-center gap-1"><ShieldAlert size={8} /> ACESSO: {currentUser.role.toUpperCase()}</span>
          </div>
          <div className="flex gap-4 items-center">
            <span>SISTEMA ATIVO</span>
            <span className="opacity-40">|</span>
            <span>V4.2.0</span>
          </div>
        </footer>
      </div>

      {suggestedRecord && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[300] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden p-6 text-center">
             <Sparkles className="text-[#0077c8] mx-auto mb-4" size={40} />
             <h3 className="font-black text-sm uppercase mb-2">Sugestão de Sequência</h3>
             <p className="text-[11px] text-slate-500 mb-6">Deseja adicionar o próximo item da fila: <br/><span className="font-black text-slate-800 uppercase">{suggestedRecord.productName}</span>?</p>
             <div className="flex flex-col gap-2">
                <button onClick={handleAcceptSuggestion} className="w-full py-3 bg-[#0077c8] text-white font-black uppercase text-[10px] rounded-xl">Sim, Adicionar</button>
                <button onClick={() => setSuggestedRecord(null)} className="w-full py-3 text-slate-400 font-black uppercase text-[10px]">Agora Não</button>
             </div>
          </div>
        </div>
      )}

      {isModalOpen && (
        <CardModal 
          card={editingCard}
          initialStatus={selectedDayForNew}
          userRole={currentUser.role}
          onClose={() => { setIsModalOpen(false); setEditingCard(undefined); }} 
          onSave={handleSaveCard} 
          onDelete={handleDeleteCard}
        />
      )}

      {isProfileOpen && (
        <ProfileModal 
          user={currentUser} 
          onClose={() => setIsProfileOpen(false)} 
          onLogout={handleLogout}
          onUpdateUser={handleUpdateUser}
        />
      )}
    </div>
  );
};

export default App;
