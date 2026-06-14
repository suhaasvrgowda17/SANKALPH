import React, { useState } from 'react';
import { 
  Users, 
  MessageSquare, 
  Share2, 
  ThumbsUp, 
  PlusCircle, 
  UserCircle2, 
  TrendingUp, 
  CheckCircle, 
  XCircle, 
  Search,
  BadgeAlert 
} from 'lucide-react';
import { CommunityStory } from '../types';

interface KnowledgeHubProps {
  stories: CommunityStory[];
  onAddStory: (story: Omit<CommunityStory, 'id' | 'farmerName' | 'location' | 'upvotes' | 'comments' | 'timestamp' | 'season'>) => Promise<void>;
  onUpvote: (id: string) => Promise<void>;
  onAddComment: (id: string, text: string) => Promise<void>;
}

export default function KnowledgeHub({ stories, onAddStory, onUpvote, onAddComment }: KnowledgeHubProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form states
  const [cropName, setCropName] = useState('Groundnut');
  const [yieldReported, setYieldReported] = useState('14 Quintals');
  const [netProfit, setNetProfit] = useState('35000');
  const [outcome, setOutcome] = useState<'Success' | 'Neutral' | 'Failed'>('Success');
  const [storyText, setStoryText] = useState('');

  // Local comments UI state
  const [expandedComments, setExpandedComments] = useState<Record<string, boolean>>({});
  const [newCommentTexts, setNewCommentTexts] = useState<Record<string, string>>({});

  const toggleComments = (postId: string) => {
    setExpandedComments(prev => ({
      ...prev,
      [postId]: !prev[postId]
    }));
  };

  const handleCommentSubmit = async (postId: string, e: React.FormEvent) => {
    e.preventDefault();
    const commentText = newCommentTexts[postId];
    if (!commentText || !commentText.trim()) return;

    try {
      await onAddComment(postId, commentText);
      setNewCommentTexts(prev => ({ ...prev, [postId]: '' }));
    } catch (err) {
      console.error(err);
    }
  };

  // Filter posts
  const filteredStories = stories.filter(post => 
    post.cropName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    post.storyText.toLowerCase().includes(searchTerm.toLowerCase()) ||
    post.farmerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    post.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storyText.trim() || !cropName.trim()) return;

    setLoading(true);
    try {
      await onAddStory({
        cropName,
        yieldReported,
        netProfit: Number(netProfit) || 0,
        outcome,
        storyText
      });
      setShowAddForm(false);
      setStoryText('');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* Forum Feed Column */}
      <div className="lg:col-span-8 space-y-4">
        {/* Search & Post Action Bar */}
        <div className="bg-[#111827] border border-gray-800 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 w-full md:max-w-md bg-gray-950/40 border border-gray-800 rounded-xl px-3 py-1.5 focus-within:border-emerald-500/35 transition-all">
            <Search className="w-4 h-4 text-gray-500 shrink-0" />
            <input
              type="text"
              placeholder="Search community crop hacks, farmers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-transparent text-xs text-white focus:outline-none"
            />
          </div>

          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="w-full md:w-auto px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-[0_2px_8px_rgba(16,185,129,0.15)] shrink-0"
          >
            <PlusCircle className="w-4.5 h-4.5" />
            <span>Report Sowing Outcome</span>
          </button>
        </div>

        {/* Stories Listing */}
        <div className="space-y-4">
          {filteredStories.length === 0 ? (
            <div className="bg-[#111827] border border-gray-800 rounded-2xl p-10 text-center text-gray-500 text-xs">
              No crowd posts match search.
            </div>
          ) : (
            filteredStories.map((post) => (
              <article key={post.id} className="bg-[#111827] border border-gray-800 rounded-2xl p-5 space-y-4 shadow-[0_2px_12px_rgba(0,0,0,0.1)]">
                {/* User card header */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-emerald-600/10 text-emerald-400 flex items-center justify-center border border-emerald-500/15">
                      <UserCircle2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-white">{post.farmerName}</h4>
                      <p className="text-[10px] text-gray-400 font-mono mt-0.5">{post.location} • {post.timestamp}</p>
                    </div>
                  </div>

                  {/* Outcome tag */}
                  <div className="flex gap-2">
                    <span className="text-[9px] bg-gray-950 font-semibold px-2 py-1 rounded-md text-gray-400 border border-gray-800">
                      {post.cropName}
                    </span>
                    <span className={`text-[9px] font-bold px-2 py-1 rounded-md uppercase border ${
                      post.outcome === 'Success' 
                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                        : post.outcome === 'Neutral' 
                        ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' 
                        : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                    }`}>
                      {post.outcome}
                    </span>
                  </div>
                </div>

                {/* Body and summary indices */}
                <div className="space-y-3">
                  <p className="text-xs text-gray-300 leading-relaxed font-sans">{post.storyText}</p>
                  
                  {/* Reported indices */}
                  <div className="grid grid-cols-2 gap-3 bg-gray-950/25 p-3 rounded-xl border border-gray-850 text-sans">
                    <div>
                      <span className="text-[9px] text-gray-500 font-mono block">FINAL YIELD REPORTED</span>
                      <span className="text-xs font-bold text-white mt-0.5 block">{post.yieldReported}</span>
                    </div>
                    <div className="border-l border-gray-850 pl-3">
                      <span className="text-[9px] text-gray-500 font-mono block">NET EARNT PROFIT</span>
                      <span className="text-xs font-semibold text-emerald-400 mt-0.5 block">₹{post.netProfit.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </div>

                {/* Footer Interactions */}
                <div className="flex items-center gap-4 pt-1 border-t border-gray-800/40 text-[11px] text-gray-400">
                  <button
                    onClick={() => onUpvote(post.id)}
                    className="flex items-center gap-1.5 hover:text-emerald-400 font-semibold cursor-pointer select-none transition-all"
                  >
                    <ThumbsUp className="w-4 h-4 text-emerald-400/80" />
                    <span>Upvote ({post.upvotes})</span>
                  </button>
                  <button
                    onClick={() => toggleComments(post.id)}
                    className="flex items-center gap-1.5 hover:text-emerald-400 font-semibold cursor-pointer select-none transition-all"
                  >
                    <MessageSquare className="w-4 h-4 text-gray-500" />
                    <span>Comments ({post.comments.length})</span>
                  </button>
                </div>

                {/* Sub-rendered Expanded Comments Section */}
                {expandedComments[post.id] && (
                  <div className="mt-3 pt-3 border-t border-gray-800/60 space-y-3">
                    <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                      {post.comments.length === 0 ? (
                        <p className="text-[10px] text-gray-500 font-mono italic">No comments yet. Start the discussion!</p>
                      ) : (
                        post.comments.map((comment) => (
                          <div key={comment.id} className="bg-gray-950/30 p-2 rounded-xl border border-gray-850 text-[11px]">
                            <div className="flex justify-between items-center text-[9px] text-gray-500 font-mono">
                              <span className="font-bold text-gray-300">{comment.authorName}</span>
                              <span>{comment.timestamp}</span>
                            </div>
                            <p className="text-gray-350 text-xs mt-1 leading-normal">{comment.text}</p>
                          </div>
                        ))
                      )}
                    </div>

                    {/* New comment input form */}
                    <form onSubmit={(e) => handleCommentSubmit(post.id, e)} className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Add translation or peer feedback comment..."
                        value={newCommentTexts[post.id] || ''}
                        onChange={(e) => setNewCommentTexts(prev => ({ ...prev, [post.id]: e.target.value }))}
                        className="flex-1 bg-gray-950 border border-gray-800 rounded-xl px-3 py-1.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500/30"
                      />
                      <button
                        type="submit"
                        className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] px-3.5 py-1.5 rounded-xl transition-all cursor-pointer shadow-md"
                      >
                        Submit
                      </button>
                    </form>
                  </div>
                )}
              </article>
            ))
          )}
        </div>
      </div>

      {/* Outcome Submission Form Column */}
      <div className="lg:col-span-4 space-y-4">
        {showAddForm ? (
          <div className="bg-[#111827] border border-gray-800 rounded-2xl p-6 space-y-4 shadow-lg sticky top-6">
            <h3 className="text-md font-semibold text-white">Report Harvest Outcome</h3>
            <p className="text-xs text-gray-400 leading-snug">
              Publish final yields to train Sankalp parameters and help nearby farmers make crop predictions.
            </p>

            <form onSubmit={handleSubmit} className="space-y-3 pt-2">
              <div className="space-y-1">
                <label className="text-[9px] text-gray-400 font-mono uppercase">Cultivar Crop</label>
                <input
                  type="text"
                  value={cropName}
                  onChange={(e) => setCropName(e.target.value)}
                  className="w-full bg-gray-950 text-xs text-white border border-gray-800 rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-500/40"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[9px] text-gray-400 font-mono uppercase">Final Yield</label>
                  <input
                    type="text"
                    value={yieldReported}
                    onChange={(e) => setYieldReported(e.target.value)}
                    placeholder="e.g. 15 Quintals"
                    className="w-full bg-gray-950 text-xs text-white border border-gray-800 rounded-xl px-3 py-2 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] text-gray-400 font-mono uppercase">Net Profit (₹)</label>
                  <input
                    type="number"
                    value={netProfit}
                    onChange={(e) => setNetProfit(e.target.value)}
                    className="w-full bg-gray-950 text-xs text-white border border-gray-800 rounded-xl px-3 py-2 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] text-gray-400 font-mono uppercase">Outcome Status</label>
                <select
                  value={outcome}
                  onChange={(e) => setOutcome(e.target.value as any)}
                  className="w-full bg-gray-950 text-xs text-white border border-gray-800 rounded-xl px-3 py-2.5 focus:outline-none"
                >
                  <option value="Success">Success (High Return)</option>
                  <option value="Neutral">Neutral (Average Yield)</option>
                  <option value="Failed">Failed (Pest/Weather damage)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] text-gray-400 font-mono uppercase">Aesthetic Story / Crop practices used</label>
                <textarea
                  value={storyText}
                  onChange={(e) => setStoryText(e.target.value)}
                  placeholder="Share sowing depths, fertilizer brands, bio-remedies, or market timings..."
                  className="w-full bg-gray-950 text-xs text-white border border-gray-800 rounded-xl px-3 py-2.5 h-24 focus:outline-none font-sans"
                  required
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="w-1/2 text-xs py-2 rounded-xl border border-gray-800 text-gray-400 hover:bg-gray-800 transition-all font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-1/2 text-xs py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold transition-all disabled:opacity-50"
                >
                  {loading ? 'Submitting...' : 'Post Story'}
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="bg-[#111827] border border-gray-800 rounded-2xl p-5 space-y-4 sticky top-6">
            <h4 className="text-xs font-semibold text-white">Peer Knowledge Center</h4>
            
            <div className="space-y-3.5 text-xs">
              <div className="p-3 bg-gray-950/45 rounded-xl border border-gray-855 leading-relaxed text-gray-350 font-sans">
                💡 <span className="font-bold text-gray-200">Suggested:</span> Deep-plowing before Sugarcane rot germination cuts insect infestations by 20%. Read Anand's story on organic soil treatment.
              </div>

              <div className="p-3 bg-gray-950/45 rounded-xl border border-gray-855 leading-relaxed text-gray-350 font-sans">
                💡 <span className="font-bold text-gray-200">Alert:</span> White beetle grub incidents reported on low-lying ragi in Mandya borders. Spray Azadirachtin if wet.
              </div>
            </div>
            
            <button
              onClick={() => setShowAddForm(true)}
              className="w-full text-xs font-bold py-2 px-3 bg-gray-950 hover:bg-gray-900 border border-gray-800 text-emerald-400 rounded-xl hover:border-emerald-500/20 transition-all cursor-pointer"
            >
              + Create New Community Story
            </button>
          </div>
        )}
      </div>

    </div>
  );
}
