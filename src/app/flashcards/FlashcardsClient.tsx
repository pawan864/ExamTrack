'use client'

import { useState } from 'react'
import { Plus, ArrowLeft, Trash2, X, Play, BookOpen, CheckCircle2, RotateCcw } from 'lucide-react'
import { createDeck, deleteDeck, addCard, deleteCard, updateCardStatus } from './actions'
import { Button } from '@/components/ui/button'

export function FlashcardsClient({ initialDecks }: { initialDecks: any[] }) {
  const [decks, setDecks] = useState(initialDecks)
  
  // Navigation State
  const [activeDeckId, setActiveDeckId] = useState<string | null>(null)
  const [isStudyMode, setIsStudyMode] = useState(false)

  // Modal State
  const [isCreateDeckModalOpen, setIsCreateDeckModalOpen] = useState(false)
  const [isAddCardModalOpen, setIsAddCardModalOpen] = useState(false)

  // Study Mode State
  const [currentCardIndex, setCurrentCardIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)

  const activeDeck = decks.find(d => d._id === activeDeckId)

  // --- Actions ---
  const handleCreateDeck = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const title = formData.get('title') as string
    const desc = formData.get('description') as string
    
    if (title) {
      await createDeck(title, desc)
      window.location.reload() // Quick refresh to grab new data
    }
  }

  const handleAddCard = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!activeDeckId) return
    const formData = new FormData(e.currentTarget)
    const front = formData.get('front') as string
    const back = formData.get('back') as string
    
    if (front && back) {
      // Optimistic update
      setDecks(decks.map(d => {
        if (d._id === activeDeckId) {
          return { ...d, cards: [...d.cards, { _id: Date.now().toString(), front, back, status: 'learning' }] }
        }
        return d
      }))
      setIsAddCardModalOpen(false)
      await addCard(activeDeckId, front, back)
    }
  }

  const handleDeleteCard = async (cardId: string) => {
    if (!activeDeckId || !confirm('Delete this card?')) return
    setDecks(decks.map(d => {
      if (d._id === activeDeckId) {
        return { ...d, cards: d.cards.filter((c: any) => c._id !== cardId) }
      }
      return d
    }))
    await deleteCard(activeDeckId, cardId)
  }

  const handleDeleteDeck = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (!confirm('Are you sure you want to delete this entire deck?')) return
    setDecks(decks.filter(d => d._id !== id))
    await deleteDeck(id)
  }

  const handleStudyResponse = async (status: 'learning' | 'known') => {
    if (!activeDeck) return
    const card = activeDeck.cards[currentCardIndex]
    
    // Optimistic Update
    setDecks(decks.map(d => {
      if (d._id === activeDeckId) {
        return {
          ...d,
          cards: d.cards.map((c: any) => c._id === card._id ? { ...c, status } : c)
        }
      }
      return d
    }))

    // Proceed to next card
    setIsFlipped(false)
    setTimeout(() => {
      setCurrentCardIndex(prev => prev + 1)
    }, 150) // wait for flip animation to reset

    // Server update
    await updateCardStatus(activeDeckId!, card._id, status)
  }

  const startStudy = () => {
    setCurrentCardIndex(0)
    setIsFlipped(false)
    setIsStudyMode(true)
  }

  // --- Renders ---

  // 1. STUDY MODE
  if (isStudyMode && activeDeck) {
    if (currentCardIndex >= activeDeck.cards.length) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[60vh]">
          <CheckCircle2 className="w-20 h-20 text-green-500 mb-6" />
          <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-200 mb-2">Deck Completed!</h2>
          <p className="text-slate-500 mb-8">You went through all the cards.</p>
          <div className="flex gap-4">
            <Button variant="outline" onClick={() => startStudy()} className="gap-2">
              <RotateCcw className="w-4 h-4" /> Restart Deck
            </Button>
            <Button onClick={() => setIsStudyMode(false)} className="gap-2">
              <ArrowLeft className="w-4 h-4" /> Back to Editor
            </Button>
          </div>
        </div>
      )
    }

    const card = activeDeck.cards[currentCardIndex]

    return (
      <div className="flex flex-col items-center min-h-[80vh] py-8">
        <div className="w-full max-w-2xl flex justify-between items-center mb-8 px-4">
          <button onClick={() => setIsStudyMode(false)} className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 flex items-center gap-2 font-medium">
            <ArrowLeft className="w-5 h-5" /> Exit
          </button>
          <div className="text-sm font-bold text-slate-400">
            Card {currentCardIndex + 1} of {activeDeck.cards.length}
          </div>
        </div>

        {/* 3D Flip Card */}
        <div className="perspective-1000 w-full max-w-2xl aspect-[3/2] cursor-pointer group" onClick={() => setIsFlipped(!isFlipped)}>
          <style jsx>{`
            .perspective-1000 { perspective: 1000px; }
            .preserve-3d { transform-style: preserve-3d; }
            .backface-hidden { backface-visibility: hidden; }
            .rotate-y-180 { transform: rotateY(180deg); }
          `}</style>
          
          <div className={`relative w-full h-full transition-transform duration-500 preserve-3d ${isFlipped ? 'rotate-y-180' : ''}`}>
            {/* Front */}
            <div className="absolute inset-0 backface-hidden bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl flex flex-col items-center justify-center p-8 text-center">
              <span className="absolute top-6 left-6 text-xs font-bold uppercase tracking-widest text-slate-400">Front</span>
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-800 dark:text-slate-100 leading-tight">
                {card.front}
              </h2>
              <p className="absolute bottom-6 text-sm text-slate-400 flex items-center gap-2">
                Click anywhere to flip
              </p>
            </div>

            {/* Back */}
            <div className="absolute inset-0 backface-hidden bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-200 dark:border-blue-800 rounded-3xl shadow-xl flex flex-col items-center justify-center p-8 text-center rotate-y-180">
              <span className="absolute top-6 left-6 text-xs font-bold uppercase tracking-widest text-blue-400">Back</span>
              <p className="text-xl sm:text-2xl font-medium text-slate-700 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
                {card.back}
              </p>
            </div>
          </div>
        </div>

        {/* Controls (Only show when flipped) */}
        <div className={`mt-12 flex gap-4 transition-opacity duration-300 ${isFlipped ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
          <button 
            onClick={(e) => { e.stopPropagation(); handleStudyResponse('learning') }}
            className="px-8 py-4 bg-orange-100 hover:bg-orange-200 text-orange-700 dark:bg-orange-900/30 dark:hover:bg-orange-900/50 dark:text-orange-400 rounded-xl font-bold text-lg transition-colors flex items-center gap-2"
          >
            🔴 Still Learning
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); handleStudyResponse('known') }}
            className="px-8 py-4 bg-green-100 hover:bg-green-200 text-green-700 dark:bg-green-900/30 dark:hover:bg-green-900/50 dark:text-green-400 rounded-xl font-bold text-lg transition-colors flex items-center gap-2"
          >
            🟢 Got it!
          </button>
        </div>
      </div>
    )
  }

  // 2. DECK EDITOR MODE
  if (activeDeckId && activeDeck) {
    const knownCount = activeDeck.cards.filter((c: any) => c.status === 'known').length
    const progress = activeDeck.cards.length === 0 ? 0 : Math.round((knownCount / activeDeck.cards.length) * 100)

    return (
      <div>
        <div className="flex items-center gap-4 mb-8">
          <button onClick={() => setActiveDeckId(null)} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-500">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{activeDeck.title}</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">{activeDeck.description}</p>
          </div>
          <Button onClick={() => setIsAddCardModalOpen(true)} className="gap-2">
            <Plus className="w-4 h-4" /> Add Card
          </Button>
          <Button onClick={startStudy} disabled={activeDeck.cards.length === 0} className="gap-2 bg-green-600 hover:bg-green-700 text-white">
            <Play className="w-4 h-4 fill-current" /> Study Deck
          </Button>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 mb-8 flex items-center gap-6">
          <div className="w-16 h-16 rounded-full border-4 border-slate-100 dark:border-slate-800 flex items-center justify-center relative">
            <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 36 36">
              <path className="text-green-500" strokeDasharray={`${progress}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="4" />
            </svg>
            <span className="font-bold text-sm text-slate-700 dark:text-slate-300">{progress}%</span>
          </div>
          <div>
            <h3 className="font-bold text-lg text-slate-800 dark:text-slate-200">Mastery Progress</h3>
            <p className="text-slate-500 text-sm">You have memorized {knownCount} out of {activeDeck.cards.length} cards.</p>
          </div>
        </div>

        {activeDeck.cards.length === 0 ? (
          <div className="text-center py-20 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900/20 text-slate-500">
            <BookOpen className="w-12 h-12 mx-auto text-slate-300 mb-4" />
            <p>This deck is empty. Add some flashcards to start studying!</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeDeck.cards.map((card: any) => (
              <div key={card._id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 relative group flex flex-col">
                <button 
                  onClick={() => handleDeleteCard(card._id)}
                  className="absolute top-3 right-3 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <div className="flex-1 mb-4">
                  <span className="text-xs font-bold uppercase text-slate-400 mb-1 block">Front</span>
                  <p className="font-medium text-slate-800 dark:text-slate-200">{card.front}</p>
                </div>
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-xs font-bold uppercase text-slate-400 mb-1 block">Back</span>
                  <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-3">{card.back}</p>
                </div>
                <div className="mt-4 flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${card.status === 'known' ? 'bg-green-500' : 'bg-orange-500'}`}></span>
                  <span className="text-xs font-medium text-slate-500">
                    {card.status === 'known' ? 'Memorized' : 'Still Learning'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add Card Modal */}
        {isAddCardModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-lg p-6 shadow-xl">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">New Flashcard</h2>
                <button onClick={() => setIsAddCardModalOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
              </div>
              <form onSubmit={handleAddCard}>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">Front (Question/Term)</label>
                  <input type="text" name="front" required autoFocus className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2" />
                </div>
                <div className="mb-6">
                  <label className="block text-sm font-medium mb-1">Back (Answer/Definition)</label>
                  <textarea name="back" required rows={4} className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2 custom-scrollbar"></textarea>
                </div>
                <div className="flex justify-end gap-3">
                  <Button type="button" variant="outline" onClick={() => setIsAddCardModalOpen(false)}>Cancel</Button>
                  <Button type="submit">Add Card</Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    )
  }

  // 3. DECK LIST MODE (Default)
  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Flashcard Decks</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Create decks to memorize formulas and short notes.</p>
        </div>
        <Button onClick={() => setIsCreateDeckModalOpen(true)} className="gap-2">
          <Plus className="w-4 h-4" /> Create Deck
        </Button>
      </div>

      {decks.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900/20 text-slate-500">
          <BookOpen className="w-12 h-12 mx-auto text-slate-300 mb-4" />
          <p>You haven't created any flashcard decks yet.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {decks.map(deck => {
            const knownCount = deck.cards.filter((c: any) => c.status === 'known').length
            const progress = deck.cards.length === 0 ? 0 : Math.round((knownCount / deck.cards.length) * 100)

            return (
              <div 
                key={deck._id} 
                onClick={() => setActiveDeckId(deck._id)}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 cursor-pointer hover:border-blue-400 dark:hover:border-blue-500 hover:shadow-md transition-all group relative"
              >
                <button 
                  onClick={(e) => handleDeleteDeck(deck._id, e)}
                  className="absolute top-4 right-4 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 mb-2 pr-6">{deck.title}</h3>
                {deck.description && <p className="text-sm text-slate-500 mb-6 line-clamp-2">{deck.description}</p>}
                
                <div className="mt-auto">
                  <div className="flex justify-between items-center text-xs font-bold text-slate-500 mb-2">
                    <span>{progress}% Mastery</span>
                    <span>{deck.cards.length} Cards</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                    <div className="bg-blue-500 h-full rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Create Deck Modal */}
      {isCreateDeckModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-md p-6 shadow-xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">Create New Deck</h2>
              <button onClick={() => setIsCreateDeckModalOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handleCreateDeck}>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Deck Title</label>
                <input type="text" name="title" placeholder="e.g. Physics Formulas" required autoFocus className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2" />
              </div>
              <div className="mb-6">
                <label className="block text-sm font-medium mb-1">Description (Optional)</label>
                <input type="text" name="description" placeholder="Important chapters..." className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2" />
              </div>
              <div className="flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={() => setIsCreateDeckModalOpen(false)}>Cancel</Button>
                <Button type="submit">Create Deck</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
