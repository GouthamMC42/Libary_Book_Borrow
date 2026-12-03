import { useEffect, useState } from "react";
import {
  BookOpen,
  LayoutDashboard,
  Search,
  Bookmark,
  RotateCcw,
  Users,
  Info,
  Plus,
  X,
  CheckCircle,
  Clock,
  AlertCircle,
  Library,
} from "lucide-react";
import "./App.css";

type BookStatus = "available" | "borrowed" | "overdue";

type Book = {
  id: number;
  title: string;
  author: string;
  category: string;
  status: BookStatus;
  borrowedBy?: string;
  dueDate?: string;
};

const initialBooks: Book[] = [
  {
    id: 1,
    title: "Data Structures Using C",
    author: "Reema Thareja",
    category: "Programming",
    status: "available",
  },
  {
    id: 2,
    title: "Operating System Concepts",
    author: "Abraham Silberschatz",
    category: "Computer Science",
    status: "available",
  },
  {
    id: 3,
    title: "Computer Networks",
    author: "Andrew S. Tanenbaum",
    category: "Networking",
    status: "overdue",
    borrowedBy: "Rahul",
    dueDate: "2026-12-01",
  },
  {
    id: 4,
    title: "Clean Code",
    author: "Robert C. Martin",
    category: "Programming",
    status: "available",
  },
  {
    id: 5,
    title: "Artificial Intelligence",
    author: "Stuart Russell",
    category: "AI",
    status: "borrowed",
    borrowedBy: "Goutham",
    dueDate: "2026-12-10",
  },
  {
    id: 6,
    title: "Database System Concepts",
    author: "Abraham Silberschatz",
    category: "Database",
    status: "available",
  },
  {
    id: 7,
    title: "Computer Organization",
    author: "Carl Hamacher",
    category: "Computer Science",
    status: "available",
  },
  {
    id: 8,
    title: "JavaScript: The Good Parts",
    author: "Douglas Crockford",
    category: "Programming",
    status: "borrowed",
    borrowedBy: "Ananya",
    dueDate: "2026-12-08",
  },
];

type Page =
  | "dashboard"
  | "books"
  | "borrowed"
  | "history"
  | "members"
  | "about";

function App() {
  const [page, setPage] = useState<Page>("dashboard");

  const [books, setBooks] = useState<Book[]>(() => {
    const saved = localStorage.getItem("library-books");

    if (saved) {
      return JSON.parse(saved);
    }

    return initialBooks;
  });

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const [showBorrowModal, setShowBorrowModal] = useState(false);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);

  const [memberName, setMemberName] = useState("");
  const [error, setError] = useState("");

  const [history, setHistory] = useState<string[]>(() => {
    const saved = localStorage.getItem("library-history");

    return saved ? JSON.parse(saved) : [];
  });

  // MOD 6 — useEffect + localStorage
  useEffect(() => {
    localStorage.setItem("library-books", JSON.stringify(books));
  }, [books]);

  useEffect(() => {
    localStorage.setItem("library-history", JSON.stringify(history));
  }, [history]);

  const categories = [
    "All",
    ...Array.from(new Set(books.map((book) => book.category))),
  ];

  const availableBooks = books.filter(
    (book) => book.status === "available"
  );

  const borrowedBooks = books.filter(
    (book) => book.status === "borrowed" || book.status === "overdue"
  );

  const overdueBooks = books.filter(
    (book) => book.status === "overdue"
  );

  // MOD 5 — Search + Filter
  const filteredBooks = books.filter((book) => {
    const matchesSearch =
      book.title.toLowerCase().includes(search.toLowerCase()) ||
      book.author.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || book.category === category;

    return matchesSearch && matchesCategory;
  });

  // MOD 7/8 — Controlled form + validation
  const openBorrowModal = (book: Book) => {
    setSelectedBook(book);
    setMemberName("");
    setError("");
    setShowBorrowModal(true);
  };

  const borrowBook = () => {
    if (!memberName.trim()) {
      setError("Please enter your name before borrowing.");
      return;
    }

    if (!selectedBook) return;

    const updatedBooks = books.map((book) => {
      if (book.id === selectedBook.id) {
        return {
          ...book,
          status: "borrowed" as BookStatus,
          borrowedBy: memberName.trim(),
          dueDate: "2026-12-15",
        };
      }

      return book;
    });

    setBooks(updatedBooks);

    setHistory((prev) => [
      ...prev,
      `${memberName.trim()} borrowed "${selectedBook.title}"`,
    ]);

    setShowBorrowModal(false);
    setSelectedBook(null);
    setMemberName("");
  };

  const returnBook = (book: Book) => {
    const updatedBooks = books.map((item) => {
      if (item.id === book.id) {
        return {
          ...item,
          status: "available" as BookStatus,
          borrowedBy: undefined,
          dueDate: undefined,
        };
      }

      return item;
    });

    setBooks(updatedBooks);

    setHistory((prev) => [
      ...prev,
      `${book.borrowedBy} returned "${book.title}"`,
    ]);
  };

  const navigate = (newPage: Page) => {
    setPage(newPage);
    setSearch("");
    setCategory("All");
  };

  return (
    <div className="app">

      {/* SIDEBAR */}

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Library size={28} />
          </div>

          <div>
            <h2>Library</h2>
            <span>Ledger</span>
          </div>
        </div>

        <nav>
          <NavButton
            icon={<LayoutDashboard size={19} />}
            text="Dashboard"
            active={page === "dashboard"}
            onClick={() => navigate("dashboard")}
          />

          <NavButton
            icon={<BookOpen size={19} />}
            text="Browse Books"
            active={page === "books"}
            onClick={() => navigate("books")}
          />

          <NavButton
            icon={<Bookmark size={19} />}
            text="Borrowed Books"
            active={page === "borrowed"}
            onClick={() => navigate("borrowed")}
          />

          <NavButton
            icon={<RotateCcw size={19} />}
            text="Return & History"
            active={page === "history"}
            onClick={() => navigate("history")}
          />

          <NavButton
            icon={<Users size={19} />}
            text="Members"
            active={page === "members"}
            onClick={() => navigate("members")}
          />

          <NavButton
            icon={<Info size={19} />}
            text="About / Help"
            active={page === "about"}
            onClick={() => navigate("about")}
          />
        </nav>

        <div className="sidebar-bottom">
          <div className="mini-card">
            <BookOpen size={18} />
            <div>
              <strong>{books.length}</strong>
              <span>Total Books</span>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN */}

      <main className="main">

        {/* TOPBAR */}

        <header className="topbar">
          <div>
            <p className="eyebrow">COLLEGE LIBRARY</p>

            <h1>
              {page === "dashboard" && "Library Dashboard"}
              {page === "books" && "Browse Books"}
              {page === "borrowed" && "My Borrowed Books"}
              {page === "history" && "Return & History"}
              {page === "members" && "Library Members"}
              {page === "about" && "About Library Ledger"}
            </h1>
          </div>

          <div className="profile">
            <div className="avatar">G</div>

            <div>
              <strong>Goutham</strong>
              <span>Student</span>
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}

        {page === "dashboard" && (
          <Dashboard
            books={books}
            available={availableBooks.length}
            borrowed={borrowedBooks.length}
            overdue={overdueBooks.length}
            navigate={navigate}
          />
        )}

        {page === "books" && (
          <BooksPage
            books={filteredBooks}
            search={search}
            setSearch={setSearch}
            category={category}
            setCategory={setCategory}
            categories={categories}
            onBorrow={openBorrowModal}
          />
        )}

        {page === "borrowed" && (
          <BorrowedPage
            books={borrowedBooks}
            onReturn={returnBook}
          />
        )}

        {page === "history" && (
          <HistoryPage
            books={books}
            history={history}
            onReturn={returnBook}
          />
        )}

        {page === "members" && <MembersPage />}

        {page === "about" && <AboutPage />}

      </main>

      {/* BORROW MODAL */}

      {showBorrowModal && selectedBook && (
        <div
          className="modal-overlay"
          onClick={() => setShowBorrowModal(false)}
        >
          <div
            className="modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="close-button"
              onClick={() => setShowBorrowModal(false)}
            >
              <X size={20} />
            </button>

            <div className="modal-icon">
              <BookOpen size={25} />
            </div>

            <h2>Borrow Book</h2>

            <p>
              You are borrowing:
            </p>

            <div className="selected-book">
              <strong>{selectedBook.title}</strong>
              <span>{selectedBook.author}</span>
            </div>

            <label>Student Name</label>

            <input
              value={memberName}
              onChange={(event) => setMemberName(event.target.value)}
              placeholder="Enter your name"
            />

            {error && (
              <div className="error">
                <AlertCircle size={17} />
                {error}
              </div>
            )}

            <button
              className="primary-button full"
              onClick={borrowBook}
            >
              <CheckCircle size={18} />
              Confirm Borrow
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================
   REUSABLE NAV BUTTON
========================= */

function NavButton({
  icon,
  text,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  text: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      className={`nav-button ${active ? "active" : ""}`}
      onClick={onClick}
    >
      {icon}
      <span>{text}</span>
    </button>
  );
}

/* =========================
   DASHBOARD
========================= */

function Dashboard({
  books,
  available,
  borrowed,
  overdue,
  navigate,
}: {
  books: Book[];
  available: number;
  borrowed: number;
  overdue: number;
  navigate: (page: Page) => void;
}) {
  return (
    <div className="page">

      <section className="hero">
        <div>
          <p className="eyebrow">WELCOME BACK 👋</p>

          <h2>
            Manage your library
            <br />
            in one place.
          </h2>

          <p>
            Search, borrow and return books while keeping
            your borrowing history organized.
          </p>

          <button
            className="primary-button"
            onClick={() => navigate("books")}
          >
            <Search size={18} />
            Browse Library
          </button>
        </div>

        <div className="hero-book">
          <BookOpen size={100} />
        </div>
      </section>

      <div className="stats">

        <StatCard
          icon={<BookOpen />}
          number={books.length}
          label="Total Books"
        />

        <StatCard
          icon={<CheckCircle />}
          number={available}
          label="Available"
        />

        <StatCard
          icon={<Bookmark />}
          number={borrowed}
          label="Borrowed"
        />

        <StatCard
          icon={<Clock />}
          number={overdue}
          label="Overdue"
        />

      </div>

      <section className="section-header">
        <div>
          <p className="eyebrow">QUICK ACCESS</p>
          <h2>Library collection</h2>
        </div>

        <button
          className="outline-button"
          onClick={() => navigate("books")}
        >
          View All
        </button>
      </section>

      <div className="book-grid">
        {books.slice(0, 4).map((book) => (
          <BookCard
            key={book.id}
            book={book}
            onBorrow={() => navigate("books")}
          />
        ))}
      </div>

    </div>
  );
}

/* =========================
   BOOKS PAGE
========================= */

function BooksPage({
  books,
  search,
  setSearch,
  category,
  setCategory,
  categories,
  onBorrow,
}: {
  books: Book[];
  search: string;
  setSearch: (value: string) => void;
  category: string;
  setCategory: (value: string) => void;
  categories: string[];
  onBorrow: (book: Book) => void;
}) {
  return (
    <div className="page">

      <div className="search-area">

        <div className="search-box">
          <Search size={20} />

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search books or authors..."
          />
        </div>

        <div className="filters">
          {categories.map((item) => (
            <button
              key={item}
              className={category === item ? "filter active" : "filter"}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

      </div>

      <div className="result-info">
        <span>{books.length} books found</span>
      </div>

      {books.length === 0 ? (
        <div className="empty">
          <Search size={45} />
          <h2>No books found</h2>
          <p>Try another search or category.</p>
        </div>
      ) : (
        <div className="book-grid">

          {books.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              onBorrow={() => onBorrow(book)}
            />
          ))}

        </div>
      )}

    </div>
  );
}

/* =========================
   BORROWED PAGE
========================= */

function BorrowedPage({
  books,
  onReturn,
}: {
  books: Book[];
  onReturn: (book: Book) => void;
}) {
  return (
    <div className="page">

      <div className="intro-card">
        <Bookmark size={25} />

        <div>
          <h2>Your borrowed books</h2>
          <p>
            Books currently issued to library members.
          </p>
        </div>
      </div>

      {books.length === 0 ? (
        <div className="empty">
          <BookOpen size={45} />
          <h2>No borrowed books</h2>
          <p>Your borrowed list is currently empty.</p>
        </div>
      ) : (
        <div className="book-grid">
          {books.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              onBorrow={() => onReturn(book)}
              returnMode
              onReturn={() => onReturn(book)}
            />
          ))}
        </div>
      )}

    </div>
  );
}

/* =========================
   HISTORY PAGE
========================= */

function HistoryPage({
  books,
  history,
  onReturn,
}: {
  books: Book[];
  history: string[];
  onReturn: (book: Book) => void;
}) {
  return (
    <div className="page">

      <div className="two-column">

        <section className="panel">

          <div className="panel-title">
            <RotateCcw size={22} />
            <h2>Books to return</h2>
          </div>

          {books
            .filter(
              (book) =>
                book.status === "borrowed" ||
                book.status === "overdue"
            )
            .map((book) => (
              <div className="history-book" key={book.id}>

                <div>
                  <strong>{book.title}</strong>
                  <span>
                    Borrowed by {book.borrowedBy}
                  </span>
                </div>

                <button
                  className="return-button"
                  onClick={() => onReturn(book)}
                >
                  <RotateCcw size={16} />
                  Return
                </button>

              </div>
            ))}

        </section>

        <section className="panel">

          <div className="panel-title">
            <Clock size={22} />
            <h2>Activity history</h2>
          </div>

          {history.length === 0 ? (
            <p className="muted">
              No activity yet.
            </p>
          ) : (
            <div className="activity-list">
              {history
                .slice()
                .reverse()
                .map((item, index) => (
                  <div
                    className="activity"
                    key={`${item}-${index}`}
                  >
                    <CheckCircle size={18} />
                    <span>{item}</span>
                  </div>
                ))}
            </div>
          )}

        </section>

      </div>

    </div>
  );
}

/* =========================
   MEMBERS PAGE
========================= */

function MembersPage() {
  const members = [
    {
      name: "Goutham",
      branch: "Information Science",
      books: 2,
    },
    {
      name: "Ananya",
      branch: "Computer Science",
      books: 1,
    },
    {
      name: "Rahul",
      branch: "Information Science",
      books: 1,
    },
    {
      name: "Sneha",
      branch: "Electronics",
      books: 0,
    },
  ];

  return (
    <div className="page">

      <div className="intro-card">
        <Users size={25} />

        <div>
          <h2>Library Members</h2>
          <p>
            Students registered with the library.
          </p>
        </div>
      </div>

      <div className="member-grid">

        {members.map((member) => (
          <div className="member-card" key={member.name}>

            <div className="member-avatar">
              {member.name.charAt(0)}
            </div>

            <div>
              <h3>{member.name}</h3>

              <p>{member.branch}</p>

              <span>
                {member.books} active borrow
                {member.books !== 1 ? "s" : ""}
              </span>
            </div>

          </div>
        ))}

      </div>

    </div>
  );
}

/* =========================
   ABOUT PAGE
========================= */

function AboutPage() {
  return (
    <div className="page">

      <div className="about-hero">

        <div className="large-icon">
          <Library size={50} />
        </div>

        <div>
          <p className="eyebrow">LIBRARY MANAGEMENT SYSTEM</p>

          <h2>Library Ledger</h2>

          <p>
            A simple web-based system for managing books,
            borrowing, returning and library activity.
          </p>
        </div>

      </div>

      <div className="feature-grid">

        <Feature
          icon={<Search />}
          title="Search & Filter"
          text="Find books quickly using search and category filters."
        />

        <Feature
          icon={<Bookmark />}
          title="Borrow Books"
          text="Borrow available books and record the student name."
        />

        <Feature
          icon={<RotateCcw />}
          title="Return Books"
          text="Return borrowed books and automatically update availability."
        />

        <Feature
          icon={<Clock />}
          title="History"
          text="Track borrowing and returning activity."
        />

      </div>

      <div className="tech-card">
        <h2>Technologies Used</h2>

        <div className="tech-list">
          <span>React</span>
          <span>Vite</span>
          <span>TypeScript</span>
          <span>Lucide Icons</span>
          <span>LocalStorage</span>
          <span>CSS</span>
        </div>
      </div>

    </div>
  );
}

/* =========================
   REUSABLE BOOK CARD
========================= */

function BookCard({
  book,
  onBorrow,
  returnMode = false,
  onReturn,
}: {
  book: Book;
  onBorrow: () => void;
  returnMode?: boolean;
  onReturn?: () => void;
}) {
  return (
    <div className="book-card">

      <div className="book-top">

        <div className="book-icon">
          <BookOpen size={28} />
        </div>

        <StatusBadge status={book.status} />

      </div>

      <p className="category">
        {book.category}
      </p>

      <h3>{book.title}</h3>

      <p className="author">
        by {book.author}
      </p>

      {book.borrowedBy && (
        <div className="borrow-info">
          <span>
            👤 {book.borrowedBy}
          </span>

          <span>
            🕒 Due: {book.dueDate}
          </span>
        </div>
      )}

      {!returnMode && book.status === "available" && (
        <button
          className="primary-button full"
          onClick={onBorrow}
        >
          <BookOpen size={17} />
          Borrow Book
        </button>
      )}

      {returnMode && onReturn && (
        <button
          className="return-button full"
          onClick={onReturn}
        >
          <RotateCcw size={17} />
          Return Book
        </button>
      )}

      {book.status === "overdue" && !returnMode && (
        <button
          className="return-button full"
          onClick={onBorrow}
        >
          <RotateCcw size={17} />
          Return Book
        </button>
      )}

    </div>
  );
}

/* =========================
   REUSABLE BADGE
========================= */

function StatusBadge({
  status,
}: {
  status: BookStatus;
}) {
  const styles = {
    available: {
      text: "AVAILABLE",
      className: "badge available",
    },

    borrowed: {
      text: "BORROWED",
      className: "badge borrowed",
    },

    overdue: {
      text: "OVERDUE",
      className: "badge overdue",
    },
  };

  const current = styles[status];

  return (
    <span className={current.className}>
      {current.text}
    </span>
  );
}

/* =========================
   STAT CARD
========================= */

function StatCard({
  icon,
  number,
  label,
}: {
  icon: React.ReactNode;
  number: number;
  label: string;
}) {
  return (
    <div className="stat-card">

      <div className="stat-icon">
        {icon}
      </div>

      <div>
        <strong>{number}</strong>
        <span>{label}</span>
      </div>

    </div>
  );
}

/* =========================
   FEATURE
========================= */

function Feature({
  icon,
  title,
  text,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
}) {
  return (
    <div className="feature">

      <div className="feature-icon">
        {icon}
      </div>

      <div>
        <h3>{title}</h3>
        <p>{text}</p>
      </div>

    </div>
  );
}

export default App;