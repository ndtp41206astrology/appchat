import React from "react";
import { useSidebar } from "../hooks/useSidebar";
import { ContactSkeleton } from "./ContactSkeleton";
import { ConversationItem } from "./ConversationItem";
import { useAppDispatch} from "../../../store/hooks"
import { addConversation } from "../../../store/slices/contactSlice";
import { websocketService } from "../../../services/websocket/websocket";

export const Sidebar: React.FC = () => {
  const dispatch = useAppDispatch()
  const {
    activeTab,
    activeConversationId,
    counts,
    filteredConversations,
    isLoading,
    searchKeyword,
    createRoom,
    selectTab,
    selectConversation,
    updateSearchKeyword,
  } = useSidebar();

  const handleStartNewChat = ()=>{
    const targetUser = searchKeyword.trim();
    if(!targetUser) return;
    //kiểm tra tk tồn tại k
      const handleCheckResponse = (response:any)=> {
        if (response?.event ==="CHECK_USER_EXIST" && response?.status === "success") {
          websocketService.off("CHECK_USER_EXIST",handleCheckResponse);

          const isExist = response?.data?.status === true;
          if(isExist) {
            dispatch(
              addConversation({
                name: targetUser,
                type:0,
                actionTime: new Date().toISOString(),
      })
     );
  selectConversation(targetUser);
  updateSearchKeyword("");
} else {
  alert(`Tài khoản"${targetUser} không tồn tại`)
}
          }
        };
        websocketService.on("CHECK_USER_EXIST", handleCheckResponse);
        websocketService.send("CHECK_USER_EXIST",{user: targetUser});
      };
      
    
  return (
    <aside className="w-full md:w-80 lg:w-96 bg-white border-r border-gray-200 flex flex-col h-full select-none">
      {/* Header Sidebar & Nút tạo phòng */}
      <div className="p-4 space-y-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-800">Tin nhắn</h2>
          <button
            onClick={createRoom}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#A78BFA] hover:bg-[#8B5CF6] text-white text-xs font-semibold rounded-xl transition-colors shadow-sm"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 4.5v15m7.5-7.5h-15"
              />
            </svg>
            Tạo phòng
          </button>
        </div>

        {/* Thanh tìm kiếm */}
        <div className="relative">
          <svg
            className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="text"
            value={searchKeyword}
            onChange={(e) => updateSearchKeyword(e.target.value)}
            placeholder="Tìm kiếm người dùng hoặc phòng..."
            className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#A78BFA]/50 focus:bg-white transition-all"
          />
        </div>

        {/* Tab điều hướng*/}
        <div className="flex bg-gray-100 p-1 rounded-xl text-xs font-semibold text-gray-500">
          <button
            onClick={() => selectTab("all")}
            className={`flex-1 py-1.5 rounded-lg transition-all ${
              activeTab === "all"
                ? "bg-white text-[#7C3AED] shadow-sm font-bold"
                : "hover:text-gray-800"
            }`}
          >
            Tất cả ({counts.all})
          </button>
          <button
            onClick={() => selectTab("personal")}
            className={`flex-1 py-1.5 rounded-lg transition-all ${
              activeTab === "personal"
                ? "bg-white text-[#7C3AED] shadow-sm font-bold"
                : "hover:text-gray-800"
            }`}
          >
            Cá nhân ({counts.personal})
          </button>
          <button
            onClick={() => selectTab("group")}
            className={`flex-1 py-1.5 rounded-lg transition-all ${
              activeTab === "group"
                ? "bg-white text-[#7C3AED] shadow-sm font-bold"
                : "hover:text-gray-800"
            }`}
          >
            Nhóm ({counts.group})
          </button>
        </div>
      </div>

      {/* Danh sách hội thoại */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
        {isLoading ? (
          <ContactSkeleton />
        ) : filteredConversations.length > 0 ? (
          filteredConversations.map((item) => (
            <ConversationItem
              key={item.name}
              item={item}
              isSelected={activeConversationId === item.name}
              onSelect={() => selectConversation(item.name)}
            />
          ))
  ) : (
          <div className="h-64 flex flex-col items-center justify-center text-center p-4">
            {searchKeyword.trim() !== "" ? (
              <>
                <p className="text-sm text-gray-600 mb-3">
                  Chưa có cuộc trò chuyện với{" "}
                  <span className="font-bold text-gray-800">
                    "{searchKeyword.trim()}"
                  </span>
                </p>
                <button
                  onClick={handleStartNewChat}
                  className="px-4 py-2 bg-[#A78BFA] hover:bg-[#8B5CF6] text-white text-xs font-semibold rounded-xl transition-colors shadow-sm"
                >
                  Nhắn tin cho {searchKeyword.trim()}
                </button>
              </>
            ) : (
              <>
                <div className="w-12 h-12 bg-purple-50 text-[#A78BFA] rounded-full flex items-center justify-center mb-3">
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                    />
                  </svg>
                </div>
                <p className="text-sm font-medium text-gray-600">
                  Không tìm thấy hội thoại
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  Thử điều chỉnh từ khóa hoặc đổi tab danh mục.
                </p>
              </>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
