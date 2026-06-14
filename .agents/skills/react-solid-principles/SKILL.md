---
name: react-solid-principles
description: Applies SOLID design principles to React components and hooks. Use this skill whenever the user asks to refactor, review, improve, or write React code following SOLID principles — including when they mention "single responsibility", "open closed", "liskov", "interface segregation", "dependency inversion", "clean components", "component design", "hook design", "prop drilling", "fat components", "god components", or ask to split/decompose/restructure React code. Also triggers for questions like "how do I make this component reusable", "this component is getting too big", "how do I avoid modifying this component to add a feature", or "how do I make this hook testable".
---

# React SOLID Principles

A practical guide to applying the five SOLID principles in React codebases — components, hooks, and prop design.

Use the principles below to **review**, **refactor**, or **write** React code. When a user shows you a component or hook, diagnose which SOLID violations exist, explain why they're a problem, and provide a concrete refactored version.

---

## S — Single Responsibility Principle (SRP)

> A component or hook should have only one reason to change.

**The problem**: A single component that fetches data, formats it, renders a list, and handles user interactions is hard to test, reuse, and reason about. When business logic changes, UI changes, and data-fetching logic all mix together, every small change risks breaking unrelated things.

**The fix**: Split bloated components into focused sub-components, and extract side-effectful or stateful logic into custom hooks.

**Bad:**
```tsx
// ❌ Does too many things: fetches, transforms, renders
function ProductPage() {
  const [products, setProducts] = useState([]);
  useEffect(() => {
    fetch('/api/products').then(r => r.json()).then(setProducts);
  }, []);

  return (
    <div>
      {products.map(p => (
        <div key={p.id}>
          <img src={p.image} />
          <h2>{p.name}</h2>
          <p>${p.price.toFixed(2)}</p>
          <button onClick={() => addToCart(p)}>Add to cart</button>
        </div>
      ))}
    </div>
  );
}
```

**Good:**
```tsx
// ✅ Data fetching extracted to a hook
function useProducts() {
  const [products, setProducts] = useState([]);
  useEffect(() => {
    fetch('/api/products').then(r => r.json()).then(setProducts);
  }, []);
  return products;
}

// ✅ Rendering extracted to a focused sub-component
function ProductCard({ product }: { product: Product }) {
  return (
    <div>
      <img src={product.image} />
      <h2>{product.name}</h2>
      <p>${product.price.toFixed(2)}</p>
      <button onClick={() => addToCart(product)}>Add to cart</button>
    </div>
  );
}

// ✅ Page component only composes
function ProductPage() {
  const products = useProducts();
  return (
    <div>
      {products.map(p => <ProductCard key={p.id} product={p} />)}
    </div>
  );
}
```

**Signals that SRP is violated:**
- A component file is 200+ lines
- A component name contains "And" (e.g. `FetchAndDisplay`)
- A `useEffect` inside a component fetches data AND transforms it AND sets multiple unrelated states

---

## O — Open/Closed Principle (OCP)

> Components should be open for extension but closed for modification.

**The problem**: Adding `if (type === 'warning')` ... `if (type === 'error')` ... inside a component every time a new variant is needed means editing source code that was already working — risking regressions.

**The fix**: Accept extension points as props — render props, `children`, React node props, or composition — so callers extend behavior without touching the component.

**Bad:**
```tsx
// ❌ Must modify the component to add a new icon type
function Alert({ type, message }: { type: 'info' | 'warning' | 'error'; message: string }) {
  const icon = type === 'info' ? '💡' : type === 'warning' ? '⚠️' : '❌';
  return <div className={`alert alert-${type}`}>{icon} {message}</div>;
}
```

**Good:**
```tsx
// ✅ Caller decides the icon — component never needs to change
function Alert({ icon, message, className }: {
  icon: React.ReactNode;
  message: string;
  className?: string;
}) {
  return <div className={cn('alert', className)}>{icon} {message}</div>;
}

// Usage — extend without modifying Alert:
<Alert icon={<InfoIcon />} message="Did you know…" className="alert-info" />
<Alert icon={<WarningIcon />} message="Watch out!" className="alert-warning" />
```

**Signals that OCP is violated:**
- A component has a `type` or `variant` prop that drives a long `if`/`switch` inside JSX
- New feature requests always require editing the same base component
- Conditional rendering of icons, colors, or labels is hardcoded inside the component

---

## L — Liskov Substitution Principle (LSP)

> When a React component wraps a native HTML element, it must behave like that element.

**The problem**: A custom `<Input>` that omits standard HTML input attributes (like `onBlur`, `autoComplete`, `aria-label`) breaks code that relies on those attributes, making it a leaky abstraction.

**The fix**: Use the rest/spread pattern (`...rest`) to forward all standard attributes to the underlying DOM element.

**Bad:**
```tsx
// ❌ Breaks when caller passes standard HTML attributes
function Input({ label, onChange }: { label: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label>{label}</label>
      <input onChange={e => onChange(e.target.value)} />
      {/* onBlur, placeholder, aria-*, autoComplete etc. all silently ignored */}
    </div>
  );
}
```

**Good:**
```tsx
// ✅ Passes through all standard HTML input attributes
type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
};

function Input({ label, ...rest }: InputProps) {
  return (
    <div>
      <label>{label}</label>
      <input {...rest} />
    </div>
  );
}

// Now callers can do:
<Input label="Email" type="email" autoComplete="email" aria-required onBlur={validate} />
```

**Signals that LSP is violated:**
- A wrapper component has an explicit, limited set of props and no `...rest` spread
- Callers have to add workarounds for missing attributes on a "custom" version of a native element
- `ref` forwarding is missing on a component designed to wrap an input or button

---

## I — Interface Segregation Principle (ISP)

> A component should not receive props it doesn't use.

**The problem**: Passing an entire `product` object to a `<Thumbnail>` that only needs `imageUrl` creates an invisible coupling — now `Thumbnail` breaks whenever the shape of `Product` changes, even if `imageUrl` hasn't changed at all.

**The fix**: Declare only the specific props a component actually uses. Destructure from the parent if needed.

**Bad:**
```tsx
// ❌ Thumbnail doesn't care about price, name, reviews — but receives all of Product
function Thumbnail({ product }: { product: Product }) {
  return <img src={product.imageUrl} alt={product.name} />;
}

// Caller:
<Thumbnail product={product} />
```

**Good:**
```tsx
// ✅ Thumbnail only knows what it needs
function Thumbnail({ imageUrl, alt }: { imageUrl: string; alt: string }) {
  return <img src={imageUrl} alt={alt} />;
}

// Caller destructures at the boundary:
<Thumbnail imageUrl={product.imageUrl} alt={product.name} />
```

**Signals that ISP is violated:**
- Child components receive a full entity object but only access one or two properties
- A component prop type is `user: User` or `product: Product` for a small display component
- Changing a data model shape causes widespread, unrelated component failures

---

## D — Dependency Inversion Principle (DIP)

> Components should depend on abstractions (props/interfaces), not concrete implementations.

**The problem**: A form component that directly calls `fetch('/api/login', ...)` inside itself is tightly coupled to that specific API call. You can't test it without mocking `fetch`, you can't reuse it for a different endpoint, and switching auth providers requires editing the component.

**The fix**: Accept behavior (like `onSubmit`, `onLoad`) as props. The component describes *what* happens structurally; the caller injects *how*.

**Bad:**
```tsx
// ❌ Hardcoded dependency on a specific API call
function LoginForm() {
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget as HTMLFormElement);
    await fetch('/api/login', { method: 'POST', body: data }); // tightly coupled!
  };
  return <form onSubmit={handleSubmit}>...</form>;
}
```

**Good:**
```tsx
// ✅ Form depends only on the abstraction: a submit handler
type LoginFormProps = {
  onSubmit: (credentials: { email: string; password: string }) => Promise<void>;
};

function LoginForm({ onSubmit }: LoginFormProps) {
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget as HTMLFormElement);
    await onSubmit({
      email: fd.get('email') as string,
      password: fd.get('password') as string,
    });
  };
  return <form onSubmit={handleSubmit}>...</form>;
}

// Concrete logic lives in the caller or a service layer:
<LoginForm onSubmit={authService.login} />
```

**Signals that DIP is violated:**
- Direct `fetch()` or API calls inside a component (not in a hook or service)
- `useEffect` that calls a specific external function by name rather than receiving it as a dependency
- A component is impossible to unit test without mocking network calls or global state

---

## Applying the Principles Together

When reviewing code, walk through each principle in order. A single component often violates multiple principles at once — prioritize the one that causes the most churn or makes testing hardest.

**Quick checklist for a pull request review:**

| Principle | Ask yourself |
|-----------|-------------|
| **SRP** | Does this component/hook do one thing? Can I name it with a single clear noun or verb? |
| **OCP** | If a new variant or feature is needed, will I need to edit this file — or can I just pass new props? |
| **LSP** | If this wraps an HTML element, does it forward all standard attributes via `...rest`? |
| **ISP** | Are child components receiving objects they only partially use? |
| **DIP** | Is any external logic (fetch, localStorage, router calls) hardcoded inside the component body? |

---

## Refactoring Workflow

When the user shows you a component to refactor:

1. **Diagnose** — identify which principles are violated and briefly explain why each one matters in this specific case.
2. **Prioritize** — if multiple violations exist, refactor the most impactful one first (usually SRP, because fixing it often resolves downstream violations).
3. **Show before/after** — always show the original code and the refactored version side by side.
4. **Explain the tradeoff** — some refactors add indirection. Acknowledge when a simpler component doesn't need full DI, and explain where the line is.
5. **Don't over-engineer** — a 20-line component that's read twice a year doesn't need the same rigor as a shared design-system component used in 50 places.
