import { render, screen } from "@testing-library/react"
import App from "./App"

test("renders the Going Dutch upload screen heading", () => {
  render(<App />)
  const heading = screen.getByRole("heading", { name: /going dutch/i })
  expect(heading).toBeInTheDocument()
})
