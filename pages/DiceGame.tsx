import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { DiceGameSession } from '../types';
import { Dice1, Dice2, Dice3, Dice4, Dice5, Dice6, Wallet, Plus, Users, Trophy, TrendingUp, TrendingDown, Clock } from 'lucide-react';

export const DiceGame = () => {
  const { 
    currentUser, 
    familyMembers, 
    gameSessions, 
    createGameSession, 
    joinGameSession, 
    rollDice, 
    getUserWallet,
    getActiveGameSessions,
    getUserGameStats
  } = useApp();

  const [betAmount, setBetAmount] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [activeSession, setActiveSession] = useState<DiceGameSession | null>(null);
  const [error, setError] = useState('');

  const wallet = getUserWallet(currentUser.id);
  const userStats = getUserGameStats(currentUser.id);
  const activeSessions = getActiveGameSessions();
  const myActiveSessions = activeSessions.filter(s => 
    s.player1Id === currentUser.id || s.player2Id === currentUser.id
  );

  useEffect(() => {
    // Auto-select active session if user is in one
    if (myActiveSessions.length > 0) {
      setActiveSession(myActiveSessions[0]);
    } else {
      setActiveSession(null);
    }
  }, [gameSessions.length]);

  const handleCreateGame = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    const amount = parseFloat(betAmount);
    if (!amount || amount <= 0) {
      setError('لطفاً مبلغ شرط را وارد کنید');
      return;
    }

    if (amount > wallet) {
      setError('موجودی کیف پول شما کافی نیست');
      return;
    }

    try {
      const session = createGameSession(amount);
      setActiveSession(session);
      setBetAmount('');
      setShowCreateForm(false);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleJoinGame = (sessionId: string) => {
    setError('');
    try {
      joinGameSession(sessionId);
      const session = gameSessions.find(s => s.id === sessionId);
      if (session) {
        setActiveSession(session);
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleRollDice = () => {
    if (!activeSession) return;
    setError('');
    try {
      rollDice(activeSession.id);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const getDiceIcon = (value: number | null) => {
    if (!value) return <Dice1 className="w-16 h-16 text-gray-300" />;
    
    const diceIcons = [Dice1, Dice2, Dice3, Dice4, Dice5, Dice6];
    const DiceIcon = diceIcons[value - 1];
    return <DiceIcon className="w-16 h-16 text-indigo-600" />;
  };

  const getPlayerName = (playerId: string) => {
    const player = familyMembers.find(m => m.id === playerId);
    return player?.name || 'ناشناس';
  };

  const getPlayerAvatar = (playerId: string) => {
    const player = familyMembers.find(m => m.id === playerId);
    return player?.avatar || '';
  };

  const formatter = new Intl.NumberFormat('fa-IR');

  const winRate = userStats && userStats.gamesPlayed > 0 
    ? ((userStats.gamesWon / userStats.gamesPlayed) * 100).toFixed(0)
    : '0';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">بازی تاس آنلاین</h1>
          <p className="text-gray-600 mt-1">با دوستان خود شرط‌بندی کنید</p>
        </div>
        <button 
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg flex items-center shadow-md transition-colors"
        >
          <Plus className="w-5 h-5 ml-2" />
          ایجاد بازی جدید
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Wallet & Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-indigo-100 text-sm">موجودی کیف پول</p>
              <p className="text-3xl font-bold mt-2" dir="ltr">{formatter.format(wallet)}</p>
              <p className="text-indigo-100 text-sm mt-1">تومان</p>
            </div>
            <Wallet className="w-12 h-12 text-indigo-200" />
          </div>
        </div>

        <div className="bg-white border border-gray-200 p-6 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">تعداد بازی‌ها</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{userStats?.gamesPlayed || 0}</p>
            </div>
            <Users className="w-10 h-10 text-gray-400" />
          </div>
        </div>

        <div className="bg-white border border-gray-200 p-6 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">نرخ برد</p>
              <p className="text-3xl font-bold text-green-600 mt-2">{winRate}%</p>
            </div>
            <Trophy className="w-10 h-10 text-yellow-500" />
          </div>
        </div>

        <div className="bg-white border border-gray-200 p-6 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">سود خالص</p>
              <p className={`text-2xl font-bold mt-2 ${(userStats?.totalWinnings || 0) - (userStats?.totalLosses || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`} dir="ltr">
                {formatter.format((userStats?.totalWinnings || 0) - (userStats?.totalLosses || 0))}
              </p>
            </div>
            {(userStats?.totalWinnings || 0) - (userStats?.totalLosses || 0) >= 0 ? (
              <TrendingUp className="w-10 h-10 text-green-500" />
            ) : (
              <TrendingDown className="w-10 h-10 text-red-500" />
            )}
          </div>
        </div>
      </div>

      {/* Create Game Form */}
      {showCreateForm && (
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm animate-fade-in-down">
          <form onSubmit={handleCreateGame} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                مبلغ شرط (تومان)
              </label>
              <input 
                type="number" 
                placeholder="مثلاً: 10000" 
                className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={betAmount} 
                onChange={e => setBetAmount(e.target.value)}
              />
              <p className="text-sm text-gray-500 mt-2">موجودی فعلی: {formatter.format(wallet)} تومان</p>
            </div>
            <div className="flex gap-3">
              <button 
                type="submit" 
                className="flex-1 bg-indigo-600 text-white py-3 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
              >
                ایجاد بازی
              </button>
              <button 
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-200 transition-colors"
              >
                انصراف
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Active Game Session */}
      {activeSession && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">بازی فعال</h2>
              <div className="flex items-center bg-white bg-opacity-20 px-4 py-2 rounded-lg">
                <Wallet className="w-5 h-5 ml-2" />
                <span className="font-bold" dir="ltr">{formatter.format(activeSession.betAmount)}</span>
                <span className="text-sm mr-2">تومان</span>
              </div>
            </div>
          </div>

          <div className="p-8">
            {activeSession.status === 'waiting' && (
              <div className="text-center py-8">
                <Clock className="w-16 h-16 text-gray-400 mx-auto mb-4 animate-pulse" />
                <p className="text-xl text-gray-600">در انتظار بازیکن دوم...</p>
                <p className="text-sm text-gray-500 mt-2">کد بازی: {activeSession.id}</p>
              </div>
            )}

            {activeSession.status === 'active' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
                {/* Player 1 */}
                <div className="text-center">
                  <img 
                    src={getPlayerAvatar(activeSession.player1Id)} 
                    alt={getPlayerName(activeSession.player1Id)}
                    className="w-24 h-24 rounded-full mx-auto mb-4 border-4 border-indigo-200"
                  />
                  <h3 className="text-lg font-bold text-gray-900">{getPlayerName(activeSession.player1Id)}</h3>
                  <div className="mt-4 flex justify-center">
                    {getDiceIcon(activeSession.player1Roll)}
                  </div>
                  {activeSession.player1Roll && (
                    <p className="text-2xl font-bold text-indigo-600 mt-2">{activeSession.player1Roll}</p>
                  )}
                </div>

                {/* VS */}
                <div className="text-center">
                  <p className="text-4xl font-bold text-gray-300">VS</p>
                  {activeSession.currentTurn === currentUser.id && (
                    <button
                      onClick={handleRollDice}
                      className="mt-6 bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-lg font-bold text-lg shadow-lg transform hover:scale-105 transition-all"
                    >
                      پرتاب تاس!
                    </button>
                  )}
                  {activeSession.currentTurn !== currentUser.id && (
                    <p className="mt-6 text-gray-500">نوبت حریف شماست...</p>
                  )}
                </div>

                {/* Player 2 */}
                <div className="text-center">
                  <img 
                    src={getPlayerAvatar(activeSession.player2Id)} 
                    alt={getPlayerName(activeSession.player2Id)}
                    className="w-24 h-24 rounded-full mx-auto mb-4 border-4 border-purple-200"
                  />
                  <h3 className="text-lg font-bold text-gray-900">{getPlayerName(activeSession.player2Id)}</h3>
                  <div className="mt-4 flex justify-center">
                    {getDiceIcon(activeSession.player2Roll)}
                  </div>
                  {activeSession.player2Roll && (
                    <p className="text-2xl font-bold text-purple-600 mt-2">{activeSession.player2Roll}</p>
                  )}
                </div>
              </div>
            )}

            {activeSession.status === 'finished' && (
              <div className="text-center py-8">
                {activeSession.winnerId === 'draw' ? (
                  <>
                    <div className="text-6xl mb-4">🤝</div>
                    <h3 className="text-3xl font-bold text-gray-700 mb-2">مساوی!</h3>
                    <p className="text-gray-600">هر دو بازیکن عدد یکسانی انداختند</p>
                  </>
                ) : (
                  <>
                    <div className="text-6xl mb-4">🎉</div>
                    <h3 className="text-3xl font-bold text-green-600 mb-2">
                      {activeSession.winnerId === currentUser.id ? 'شما برنده شدید!' : `${getPlayerName(activeSession.winnerId)} برنده شد!`}
                    </h3>
                    <p className="text-2xl text-gray-700 mt-4" dir="ltr">
                      {activeSession.player1Roll} - {activeSession.player2Roll}
                    </p>
                    <p className="text-lg text-gray-600 mt-2">
                      مبلغ شرط: {formatter.format(activeSession.betAmount)} تومان
                    </p>
                  </>
                )}
                <button
                  onClick={() => setActiveSession(null)}
                  className="mt-6 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                >
                  بازگشت به لیست بازی‌ها
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Available Games */}
      {!activeSession && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-xl font-bold text-gray-800">بازی‌های در انتظار</h3>
          </div>
          <div className="p-6">
            {activeSessions.filter(s => s.status === 'waiting' && s.player1Id !== currentUser.id).length === 0 ? (
              <div className="text-center py-12">
                <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">هیچ بازی در انتظاری وجود ندارد</p>
                <p className="text-sm text-gray-400 mt-2">یک بازی جدید ایجاد کنید</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {activeSessions
                  .filter(s => s.status === 'waiting' && s.player1Id !== currentUser.id)
                  .map(session => (
                    <div key={session.id} className="border border-gray-200 rounded-lg p-4 hover:border-indigo-300 hover:shadow-md transition-all">
                      <div className="flex items-center mb-3">
                        <img 
                          src={getPlayerAvatar(session.player1Id)} 
                          alt={getPlayerName(session.player1Id)}
                          className="w-12 h-12 rounded-full ml-3"
                        />
                        <div>
                          <p className="font-bold text-gray-900">{getPlayerName(session.player1Id)}</p>
                          <p className="text-sm text-gray-500">در انتظار حریف</p>
                        </div>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-3 mb-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">مبلغ شرط:</span>
                          <span className="font-bold text-indigo-600" dir="ltr">{formatter.format(session.betAmount)} تومان</span>
                        </div>
                      </div>
                      <button
                        onClick={() => handleJoinGame(session.id)}
                        disabled={wallet < session.betAmount}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg font-medium transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                      >
                        {wallet < session.betAmount ? 'موجودی ناکافی' : 'پیوستن به بازی'}
                      </button>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Recent Games */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-xl font-bold text-gray-800">بازی‌های اخیر</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead className="bg-gray-50 text-gray-700 font-medium">
              <tr>
                <th className="px-6 py-4">بازیکن ۱</th>
                <th className="px-6 py-4">بازیکن ۲</th>
                <th className="px-6 py-4">نتیجه</th>
                <th className="px-6 py-4">مبلغ</th>
                <th className="px-6 py-4">برنده</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {gameSessions
                .filter(s => s.status === 'finished')
                .slice(0, 10)
                .map(session => (
                  <tr key={session.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <img src={getPlayerAvatar(session.player1Id)} alt="" className="w-8 h-8 rounded-full ml-2" />
                        {getPlayerName(session.player1Id)}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <img src={getPlayerAvatar(session.player2Id)} alt="" className="w-8 h-8 rounded-full ml-2" />
                        {getPlayerName(session.player2Id)}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-bold" dir="ltr">
                      {session.player1Roll} - {session.player2Roll}
                    </td>
                    <td className="px-6 py-4" dir="ltr">
                      {formatter.format(session.betAmount)} تومان
                    </td>
                    <td className="px-6 py-4">
                      {session.winnerId === 'draw' ? (
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                          مساوی
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          <Trophy className="w-3 h-3 ml-1" />
                          {getPlayerName(session.winnerId)}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              {gameSessions.filter(s => s.status === 'finished').length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-400">
                    هنوز بازی تمام شده‌ای وجود ندارد
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
