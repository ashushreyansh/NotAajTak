const out = { target: "_blank", rel: "noreferrer" };

export default function Page({ name }) {
  if (name === "about")
    return (
      <section>
        <h2>About us</h2>
        <p>
          NotAajTak is a news reader you can control by clicking, typing or
          speaking. Headlines come from publishers’ RSS feeds, and each story
          links to the original.
        </p>
      </section>
    );
  if (name === "contact")
    return (
      <section>
        <h2>Contact</h2>
        <ul>
          <li>
            <a
              href="https://www.linkedin.com/in/shreyansh-chaurasia-5910781a9/"
              {...out}
            >
              Shreyansh Chaurasia
            </a>
          </li>
          <li>
            <a
              href="https://www.linkedin.com/in/ritik-agarwal-a55317161/"
              {...out}
            >
              Ritik Agarwal
            </a>
          </li>
        </ul>
      </section>
    );
  return (
    <section>
      <h2>Write to us</h2>
      <p>
        Found a bug or have an idea?{" "}
        <a
          href="https://github.com/ashushreyansh/NotAajTak/issues/new"
          {...out}
        >
          Open an issue on GitHub
        </a>
        .
      </p>
    </section>
  );
}
