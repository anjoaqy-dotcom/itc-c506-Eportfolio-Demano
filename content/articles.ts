export type ArticleListEntry = {
  term: string;
  text: string;
};

export type ArticleBlock =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; items: ArticleListEntry[] };

export type Article = {
  slug: string;
  number: string;
  title: string;
  category: string;
  excerpt: string;
  readingTime: string;
  content: ArticleBlock[];
  reflection: {
    title: string;
    paragraphs: string[];
  };
};

export const articles: Article[] = [
  {
    slug: "why-is-predictive-analytics-important",
    number: "01",
    title: "Why Is Predictive Analytics Important in Today's Business?",
    category: "Business & Analytics",
    excerpt:
      "A look at how businesses use historical data to guess what comes next, understand their customers better, and make smarter decisions. I also share why I think this topic matters for future IT professionals.",
    readingTime: "5 min read",
    content: [
      {
        type: "heading",
        text: "What Is Predictive Analytics?",
      },
      {
        type: "paragraph",
        text: "Predictive analytics is basically the practice of using old data to make an educated guess about the future. It combines statistics and machine learning to estimate things like how many items a store will sell next month, which customers might cancel a subscription, or which bank transactions look suspicious. Instead of just showing a business what already happened, it tries to answer the more interesting question: what is likely to happen next?",
      },
      {
        type: "paragraph",
        text: "Businesses collect a crazy amount of information every day. There are sales records, website clicks, customer reviews, support tickets, and delivery logs. Predictive analytics takes all of that and looks for patterns. Those patterns can then turn into forecasts that managers and teams can actually use. It is kind of like using the past as a guide, except a computer is doing the pattern spotting for you.",
      },
      {
        type: "heading",
        text: "How Businesses Use Historical Data to Predict the Future",
      },
      {
        type: "paragraph",
        text: "The idea behind it is pretty straightforward. If something keeps happening in a certain way, there is a good chance it will happen again under similar conditions. To make a prediction, a business feeds a model its historical data. For example, a retailer might give it several years of monthly sales records. The model learns which factors seem to push sales up or down, and then it applies that knowledge to new data.",
      },
      {
        type: "paragraph",
        text: "Predictions are not magic, though. They are really just probabilities. A model might tell a company that a certain customer has an 80 percent chance of leaving, or that a branch is likely to run out of stock before December. That is not a guarantee, but it still helps a lot. Reducing uncertainty, even a little, can make a big difference when someone has to choose between two plans.",
      },
      {
        type: "heading",
        text: "Making Informed Decisions Instead of Guessing",
      },
      {
        type: "paragraph",
        text: "This is probably the biggest reason predictive analytics matters. It helps companies stop being reactive and start being proactive. Without it, a business often finds out about a problem after the damage is done. A product flops, or a group of loyal customers leaves, and only then does anyone ask what went wrong. With predictive tools, warning signs show up earlier, so people can step in before things get worse.",
      },
      {
        type: "paragraph",
        text: "It also changes how decisions get made day to day. A marketing team can spend its budget on the customers who are most likely to respond. An operations team can get ready for a busy season before it hits. Managers can compare a few scenarios and pick the one that looks most promising. The point is not to remove human judgment. It is to give people better information so their judgment is not just guesswork.",
      },
      {
        type: "heading",
        text: "Understanding Customer Behavior",
      },
      {
        type: "paragraph",
        text: "I think the most visible use of predictive analytics is in understanding customers. People leave clues everywhere online. We show what we browse, what we actually buy, how often we come back, and when we suddenly go quiet. Models can take those clues and group customers who behave in similar ways. That helps companies send more relevant recommendations and offers instead of blasting everyone with the same message.",
      },
      {
        type: "paragraph",
        text: "Customer retention is a good example. A subscription company can build a churn model to flag users who look like they might cancel soon. The company can then reach out with a reminder, a special deal, or some helpful content before the user actually leaves. It is more efficient than treating every customer the same, because the business can focus its time on the people who need attention.",
      },
      {
        type: "heading",
        text: "Real-World Applications Across Industries",
      },
      {
        type: "paragraph",
        text: "Predictive analytics shows up in a lot more places than most people realize. Here are some examples that stood out to me:",
      },
      {
        type: "list",
        items: [
          {
            term: "Sales forecasting",
            text: "Retailers and online stores look at past sales, holidays, and promos to estimate future demand. That helps them decide what to stock, how to price it, and when to run ads.",
          },
          {
            term: "Risk management",
            text: "Banks use models to score credit and to catch fraudulent transactions as they happen. Insurance companies do something similar when they estimate risk and set premiums.",
          },
          {
            term: "Inventory management",
            text: "Supply chain teams try to predict which products will sell and when. The goal is to avoid empty shelves on one hand and warehouses full of unsold items on the other.",
          },
          {
            term: "Business planning",
            text: "Companies use forecasts to plan budgets, hire the right number of people, schedule production, and even decide whether to expand into a new area.",
          },
          {
            term: "Healthcare",
            text: "Hospitals use predictive models to spot patients who are at high risk of complications or readmission. That gives doctors time to act earlier.",
          },
          {
            term: "Manufacturing",
            text: "Machines with sensors produce data that can warn when a part is about to fail. Maintenance can then be scheduled before a sudden breakdown stops the whole line.",
          },
        ],
      },
      {
        type: "heading",
        text: "Why It Is Becoming More Important",
      },
      {
        type: "paragraph",
        text: "Predictive analytics is not new. It has been around for decades. What is new is how much data we have, how cheap it is to process, and how many tools are available. Cloud services and modern software mean even smaller companies can analyze data without hiring a huge technical team.",
      },
      {
        type: "paragraph",
        text: "Competition plays a role too. Customers expect more personalized service now, and companies that can anticipate what people want tend to keep them around. Markets also move fast, so seeing a trend late can be expensive. The rise of AI has pushed this even further. Machine learning models that once sounded like research projects are now just part of normal business operations.",
      },
      {
        type: "paragraph",
        text: "So predictive analytics is no longer a nice extra for big companies. It is becoming something any business needs if it wants to stay competitive and make smart, timely decisions.",
      },
    ],
    reflection: {
      title: "Why This Matters to Me as a Future IT Professional",
      paragraphs: [
        "Honestly, when I first heard the term predictive analytics, I thought it was only for data scientists. But the more I learn, the more I see that IT professionals are part of this too. We are no longer just building systems that store and display data. We are also expected to build systems that learn from data and help people make decisions.",
        "Even if I do not become a data scientist, I think knowing how predictive models work will help me. I will be able to talk to data teams more clearly, design better applications, and understand where technology actually creates value for a business. This topic also reminds me that predictions are only as good as the data behind them and the people interpreting them. As a future IT professional, I want to be someone who understands both the power and the limits of these tools.",
      ],
    },
  },
  {
    slug: "my-expectations-in-this-course",
    number: "02",
    title: "What Are Your Expectations in This Course?",
    category: "Course Reflection",
    excerpt:
      "My honest goals and hopes for ITC C506 – Predictive Modelling, from learning the basics to using data-driven thinking in future IT work.",
    readingTime: "4 min read",
    content: [
      {
        type: "paragraph",
        text: "Now that ITC C506 – Predictive Modelling is starting, I have mixed feelings. Part of me is excited, and part of me is a little nervous. The words statistics, algorithms, and models sound intimidating at first. Still, predictive modelling is one of the most interesting areas in tech right now, and I want to actually understand how data can solve real problems instead of just memorizing steps for an exam. Here are some of the things I am hoping to get out of this semester.",
      },
      {
        type: "heading",
        text: "Building a Strong Foundation",
      },
      {
        type: "paragraph",
        text: "My first expectation is to learn the fundamentals properly. I want to know what predictive modelling really is and how it differs from descriptive and diagnostic analytics. I also want to see how a real project flows from a question, to a dataset, to a model, and finally to a decision. On the technique side, I hope to get comfortable with the ideas behind regression, classification, clustering, and decision trees without getting lost in the math.",
      },
      {
        type: "paragraph",
        text: "I know one semester will not make me an expert. That is fine. What matters to me is building a foundation I can keep learning from. I would rather understand why a method works than just memorize the steps to run it.",
      },
      {
        type: "heading",
        text: "From Raw Data to Useful Insight",
      },
      {
        type: "paragraph",
        text: "Another thing I expect to learn is how data is actually collected, processed, and analyzed. In class activities and labs, I imagine we will work with real or realistic datasets. From what I have experienced so far, real data is rarely clean. It is messy, incomplete, and sometimes just confusing. I want to learn how to prepare it by handling missing values, spotting outliers, and figuring out which variables matter.",
      },
      {
        type: "paragraph",
        text: "I also want to get better at interpreting data and recognizing patterns. Training a model is one thing. Making sense of what comes out is another. I hope this course trains me to look at charts and results and ask better questions. Does this pattern mean anything? Could it just be luck? What is the model missing? That kind of thinking seems useful well beyond this subject.",
      },
      {
        type: "heading",
        text: "Hands-On Experience with Techniques and Tools",
      },
      {
        type: "paragraph",
        text: "I am also hoping for a lot of hands-on work. I want to try different predictive analytics techniques and algorithms, not just read about them. That means understanding supervised and unsupervised learning, seeing how models are evaluated, and learning why overfitting is such a big deal. I also hope to get comfortable with at least one data analysis tool or programming language through our laboratory activities.",
      },
      {
        type: "paragraph",
        text: "Honestly, I think I will learn the most from doing. When a model gives a weird result, I want to figure out why and fix it. That process sounds frustrating sometimes, but it is probably where the real learning happens.",
      },
      {
        type: "heading",
        text: "Solving Real-World Problems",
      },
      {
        type: "paragraph",
        text: "What excites me most is the chance to solve real-world problems. I hope we get to see how predictive modelling is used in actual industries like sales forecasting, risk management, healthcare, and fraud detection. I also want activities and projects that connect theory to practice. When I can see how a technique would be used by a real company, the concepts stick a lot better for me.",
      },
      {
        type: "paragraph",
        text: "I also expect this course to strengthen my analytical thinking and problem-solving skills. Working with datasets means making mistakes, testing ideas, and being patient with details. I think those habits will help me in my other IT subjects too, not just this one.",
      },
      {
        type: "heading",
        text: "Applying It to My Future",
      },
      {
        type: "paragraph",
        text: "Finally, I hope to apply what I learn to future IT projects and professional work. Data is everywhere now. Even if my future job is not specifically about data science, I think being able to understand and use data will give me an edge. Whether I am building a system, looking at user feedback, or helping a team make a decision, I want to be someone who thinks in a data-driven way.",
      },
    ],
    reflection: {
      title: "Closing Thought",
      paragraphs: [
        "More than anything, I am excited to learn how data can be transformed into useful information for decision-making. I am looking forward to the lessons, the lab activities, the challenging parts, and that moment when a messy dataset finally starts to make sense.",
        "This course is a chance to add an important skill set to my IT background. I plan to make the most of it.",
      ],
    },
  },
];

export function getArticle(slug: string) {
  return articles.find((article) => article.slug === slug);
}
