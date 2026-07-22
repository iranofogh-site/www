# show_tree.py
import os
from pathlib import Path
from typing import List, Optional
import argparse

class TreeGenerator:
    def __init__(self, max_depth: Optional[int] = None, show_hidden: bool = False):
        self.max_depth = max_depth
        self.show_hidden = show_hidden
        self.file_count = 0
        self.dir_count = 0
        
    def is_hidden(self, path: Path) -> bool:
        """بررسی می‌کند آیا فایل/پوشه مخفی است"""
        if os.name == 'nt':  # Windows
            import ctypes
            try:
                attrs = ctypes.windll.kernel32.GetFileAttributesW(str(path))
                return attrs & 2 != 0
            except:
                return path.name.startswith('.')
        else:  # Linux/Mac
            return path.name.startswith('.')
    
    def should_skip(self, path: Path) -> bool:
        """بررسی می‌کند آیا باید از این آیتم صرف نظر کرد"""
        if not self.show_hidden and self.is_hidden(path):
            return True
        # صرف نظر از پوشه‌های سیستم
        system_folders = {'.git', '__pycache__', 'node_modules', 'admin-tests ', ' playwright-report', '.github','.git','.impeccable', '.next', 'images', 'font', 'supabase'}
        if path.name in system_folders:
            return True
        return False
    
    def get_file_icon(self, path: Path) -> str:
        """آیکون مناسب بر اساس نوع فایل برمی‌گرداند"""
        if path.is_dir():
            return "📁 "
        
        extensions = {
            '.py': '🐍 ', '.pyc': '🔰 ', '.js': '📜 ', '.ts': '📘 ',
            '.html': '🌐 ', '.css': '🎨 ', '.json': '📋 ', '.md': '📝 ',
            '.txt': '📄 ', '.csv': '📊 ', '.xml': '📑 ', '.yaml': '⚙️ ',
            '.yml': '⚙️ ', '.sql': '🗃️ ', '.db': '💾 ', '.sqlite': '🗄️ ',
            '.jpg': '🖼️ ', '.jpeg': '🖼️ ', '.png': '🖼️ ', '.gif': '🎬 ',
            '.mp3': '🎵 ', '.mp4': '🎬 ', '.wav': '🎵 ', '.avi': '🎬 ',
            '.pdf': '📕 ', '.doc': '📘 ', '.docx': '📘 ', '.xls': '📊 ',
            '.xlsx': '📊 ', '.ppt': '📽️ ', '.pptx': '📽️ ', '.zip': '📦 ',
            '.rar': '📦 ', '.7z': '📦 ', '.tar': '📦 ', '.gz': '📦 ',
            '.exe': '⚙️ ', '.sh': '🐚 ', '.bat': '⚙️ ', '.ps1': '💻 '
        }
        
        return extensions.get(path.suffix.lower(), "📄 ")
    
    def generate_tree(
        self, 
        directory: Path, 
        prefix: str = "", 
        depth: int = 0,
        is_last: bool = True
    ) -> List[str]:
        """
        ساختار درختی را تولید می‌کند
        
        Args:
            directory: مسیر پوشه
            prefix: پیشوند برای نمایش
            depth: عمق جاری
            is_last: آیا آخرین آیتم در این سطح است؟
            
        Returns:
            لیست خطوط درختی
        """
        if self.max_depth and depth > self.max_depth:
            return []
        
        lines = []
        current_prefix = "└── " if is_last else "├── "
        icon = self.get_file_icon(directory)
        lines.append(f"{prefix}{current_prefix}{icon}{directory.name}")
        
        if directory.is_dir():
            self.dir_count += 1
            try:
                # دریافت تمام آیتم‌ها در پوشه
                items = []
                for item in directory.iterdir():
                    if not self.should_skip(item):
                        items.append(item)
                
                # مرتب‌سازی: پوشه‌ها اول، سپس فایل‌ها
                items.sort(key=lambda x: (not x.is_dir(), x.name.lower()))
                
                # تولید درخت برای هر آیتم
                for index, item in enumerate(items):
                    is_item_last = (index == len(items) - 1)
                    child_prefix = prefix + ("    " if is_last else "│   ")
                    
                    if item.is_dir():
                        child_lines = self.generate_tree(
                            item, child_prefix, depth + 1, is_item_last
                        )
                        lines.extend(child_lines)
                    else:
                        self.file_count += 1
                        item_icon = self.get_file_icon(item)
                        lines.append(
                            f"{child_prefix}{'└── ' if is_item_last else '├── '}"
                            f"{item_icon}{item.name}"
                        )
            except PermissionError:
                lines.append(f"{prefix}    │   🔒 دسترسی رد شد")
            except Exception as e:
                lines.append(f"{prefix}    │   ⚠️  خطا: {str(e)}")
        
        return lines
    
    def print_tree(
        self, 
        root_path: str, 
        show_stats: bool = True,
        filter_ext: Optional[str] = None
    ) -> None:
        """
        درخت را چاپ می‌کند
        
        Args:
            root_path: مسیر ریشه
            show_stats: نمایش آمار
            filter_ext: فیلتر بر اساس پسوند فایل (مثال: .py)
        """
        root = Path(root_path).expanduser().resolve()
        
        if not root.exists():
            print(f"❌ مسیر '{root_path}' وجود ندارد!")
            return
        
        print(f"\n{'='*60}")
        print(f"🌳 ساختار درختی: {root}")
        print(f"{'='*60}\n")
        
        # ریشه
        print(f"📁 {root.name}/" if root.is_dir() else f"📄 {root.name}")
        
        # تولید درخت
        all_lines = []
        if root.is_dir():
            self.dir_count = 0
            self.file_count = 0
            
            # دریافت آیتم‌های ریشه
            items = []
            for item in root.iterdir():
                if not self.should_skip(item):
                    if filter_ext:
                        if item.is_dir() or item.suffix.lower() == filter_ext.lower():
                            items.append(item)
                    else:
                        items.append(item)
            
            items.sort(key=lambda x: (not x.is_dir(), x.name.lower()))
            
            for index, item in enumerate(items):
                is_last = (index == len(items) - 1)
                if item.is_dir():
                    child_lines = self.generate_tree(item, "", 0, is_last)
                    all_lines.extend(child_lines)
                else:
                    self.file_count += 1
                    item_icon = self.get_file_icon(item)
                    prefix = "└── " if is_last else "├── "
                    all_lines.append(f"{prefix}{item_icon}{item.name}")
        
        # چاپ خطوط
        for line in all_lines:
            print(line)
        
        # نمایش آمار
        if show_stats:
            print(f"\n{'='*60}")
            print(f"📊 آمار: {self.dir_count} پوشه | {self.file_count} فایل")
            print(f"{'='*60}")

def create_sample_structure():
    """ایجاد یک ساختار نمونه برای نمایش"""
    import tempfile
    import shutil
    
    # ایجاد یک پوشه موقت
    temp_dir = tempfile.mkdtemp(prefix="sample_tree_")
    root = Path(temp_dir)
    
    # ایجاد ساختار نمونه
    structure = {
        "DB_Voice_Bank": {
            "01_Interviews": ["With_Founders", "With_Marketers", "With_Sales"],
            "02_Internal_Meetings": {
                "Brainstorming": ["session1.mp3", "session2.mp3", "notes.txt"],
                "Retrospective": ["retro_2024_q1.mp3"],
                "Strategy": ["plan_2024.pdf", "goals.md"]
            },
            "03_Solo_Thoughts": {
                "Problem_Analysis": ["issue1.wav", "issue2.wav"],
                "Idea_Flash": ["idea_lightbulb.mp3"],
                "Lesson_Learned": ["mistake_reflection.mp3"]
            },
            "04_Customer_Calls": {
                "Support": ["call_001.mp3", "transcript_001.txt"],
                "Feedback": ["feedback_jan.wav"],
                "Pre_Sale": ["demo_call.mp3", "questions.txt"]
            },
            "00_Meta": {
                "Project_Guide.txt": "",
                "Tags_Index.txt": "",
                "config.json": "",
                "backup": {
                    "old": ["archive_2023.zip"],
                    "temp": [".tmp_file"]
                }
            },
            ".hidden_folder": ["secret.txt"],
            "readme.md": "",
            "requirements.txt": "",
            "setup.py": ""
        }
    }
    
    def create_structure(base_path: Path, struct: dict):
        for name, content in struct.items():
            item_path = base_path / name
            
            if isinstance(content, dict):
                item_path.mkdir(exist_ok=True)
                create_structure(item_path, content)
            elif isinstance(content, list):
                item_path.mkdir(exist_ok=True)
                for subitem in content:
                    if '.' in str(subitem):  # فایل
                        (item_path / subitem).touch()
                    else:  # پوشه
                        (item_path / subitem).mkdir(exist_ok=True)
            elif content == "":  # فایل خالی
                item_path.touch()
    
    create_structure(root, structure)
    
    print(f"✅ ساختار نمونه در این مسیر ایجاد شد: {root}")
    print(f"برای تست اسکریپت، دستور زیر را اجرا کنید:")
    print(f"python show_tree.py {root}")
    
    return root

def main():
    parser = argparse.ArgumentParser(
        description="نمایش ساختار درختی پوشه‌ها و فایل‌ها",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
مثال‌ها:
  python show_tree.py .                      # نمایش پوشه جاری
  python show_tree.py ./DB_Voice_Bank        # نمایش پوشه خاص
  python show_tree.py . -d 2                 # محدود کردن عمق به ۲
  python show_tree.py . -a                   # نمایش فایل‌های مخفی
  python show_tree.py . -f .py               # نمایش فقط فایل‌های پایتون
  python show_tree.py --create-sample        # ایجاد ساختار نمونه
  python show_tree.py . --no-stats           # بدون نمایش آمار
        """
    )
    
    parser.add_argument(
        "path", 
        nargs="?", 
        default=".",
        help="مسیر مورد نظر (پیش‌فرض: پوشه جاری)"
    )
    
    parser.add_argument(
        "-d", "--depth",
        type=int,
        help="محدودیت عمق نمایش"
    )
    
    parser.add_argument(
        "-a", "--all",
        action="store_true",
        help="نمایش فایل‌های مخفی و پوشه‌های سیستم"
    )
    
    parser.add_argument(
        "-f", "--filter",
        help="فیلتر بر اساس پسوند فایل (مثال: .py .txt)"
    )
    
    parser.add_argument(
        "--create-sample",
        action="store_true",
        help="ایجاد یک ساختار درختی نمونه"
    )
    
    parser.add_argument(
        "--no-stats",
        action="store_true",
        help="عدم نمایش آمار"
    )
    
    args = parser.parse_args()
    
    if args.create_sample:
        create_sample_structure()
        return
    
    # ایجاد generator
    tree_gen = TreeGenerator(max_depth=args.depth, show_hidden=args.all)
    
    # نمایش درخت
    tree_gen.print_tree(
        args.path, 
        show_stats=not args.no_stats,
        filter_ext=args.filter
    )

if __name__ == "__main__":
    main()